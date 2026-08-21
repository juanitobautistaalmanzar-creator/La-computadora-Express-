const Compra = require("../models/Compra.model");
const OrdenServicio = require("../models/OrdenServicio.model");
const Usuario = require("../models/Usuario.model");
const Producto = require("../models/Producto.model");
const pdfGenerator = require("../utils/pdfGenerator");
const { enviarCorreoFacturaCompra, enviarCorreoReciboServicio } = require("../config/mailer");

// === CONTROLADORES DE COMPRAS (CLIENTES) ===

exports.crearCompra = async (req, res) => {
  try {
    const { items, metodoEntrega, direccion } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ exito: false, mensaje: "La compra debe incluir al menos un producto." });
    }

    // Recalcular el precio total y verificar precios oficiales en MongoDB (Seguridad SEC-001)
    let totalCalculadoServidor = 0;
    const itemsValidados = [];

    for (const item of items) {
      if (!item._id || !item.cantidad || item.cantidad <= 0) {
        return res.status(400).json({ exito: false, mensaje: "Datos de producto inválidos en el carrito." });
      }

      const productoDb = await Producto.findById(item._id);
      if (!productoDb) {
        return res.status(404).json({ exito: false, mensaje: `El producto '${item.nombre || item._id}' ya no existe o no está disponible.` });
      }

      const cantidadInt = Math.max(1, Math.floor(Number(item.cantidad)));
      const subtotalItem = productoDb.precio * cantidadInt;
      totalCalculadoServidor += subtotalItem;

      itemsValidados.push({
        _id: productoDb._id.toString(),
        nombre: productoDb.nombre,
        descripcion: productoDb.descripcion,
        precio: productoDb.precio, // Precio oficial verificado de la BD
        categoria: productoDb.categoria,
        imagen: productoDb.imagen,
        cantidad: cantidadInt,
      });
    }

    const nuevaCompra = new Compra({
      usuario: req.usuario.id,
      items: itemsValidados,
      total: totalCalculadoServidor, // Total verificado e inmutable en el servidor
      metodoEntrega,
      direccion,
      estadoPago: "pendiente", // Por defecto pendiente
    });

    await nuevaCompra.save();
    res.status(201).json({ exito: true, compra: nuevaCompra });
  } catch (error) {
    console.error("Error al registrar compra:", error);
    res.status(500).json({ exito: false, mensaje: "Error interno al registrar la compra." });
  }
};

exports.obtenerMisCompras = async (req, res) => {
  try {
    const compras = await Compra.find({ usuario: req.usuario.id }).sort({ createdAt: -1 });
    res.json({ exito: true, compras });
  } catch (error) {
    console.error("Error al obtener compras de usuario:", error);
    res.status(500).json({ exito: false, mensaje: "Error al obtener historial de compras." });
  }
};

// === CONTROLADORES DE SERVICIOS (CLIENTES) ===

exports.obtenerMisServicios = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.usuario.id);
    if (!usuario) {
      return res.status(404).json({ exito: false, mensaje: "Usuario no encontrado." });
    }
    const servicios = await OrdenServicio.find({ usuarioEmail: usuario.email }).sort({ createdAt: -1 });
    res.json({ exito: true, servicios });
  } catch (error) {
    console.error("Error al obtener servicios de cliente:", error);
    res.status(500).json({ exito: false, mensaje: "Error al obtener historial de servicios." });
  }
};

// === CONSULTA PÚBLICA DE TICKET (PÁGINA DE INICIO) ===

exports.publicLookup = async (req, res) => {
  try {
    const { numero } = req.params;
    const orden = await OrdenServicio.findOne({ numeroOrden: numero });

    if (!orden) {
      return res.status(404).json({ exito: false, mensaje: "Orden de servicio no encontrada." });
    }

    res.json({ exito: true, orden });
  } catch (error) {
    console.error("Error en consulta pública de orden:", error);
    res.status(500).json({ exito: false, mensaje: "Error al consultar estado de la orden." });
  }
};

// === CONTROLADORES ADMINISTRATIVOS (SOLO ADMIN) ===

exports.crearOrdenServicio = async (req, res) => {
  try {
    const { usuarioEmail, numeroOrden, equipo, categoria, descripcion, estado, precioAproximado, tiempoEstimado } = req.body;

    if (!usuarioEmail || !numeroOrden || !equipo || !descripcion) {
      return res.status(400).json({ exito: false, mensaje: "Completa todos los campos obligatorios." });
    }

    // Verificar si ya existe el número de orden
    const existe = await OrdenServicio.findOne({ numeroOrden });
    if (existe) {
      return res.status(400).json({ exito: false, mensaje: "El número de orden ya está registrado." });
    }

    const nuevaOrden = new OrdenServicio({
      usuarioEmail,
      numeroOrden,
      equipo,
      categoria,
      descripcion,
      estado,
      precioAproximado,
      tiempoEstimado,
    });

    await nuevaOrden.save();

    // Intentar buscar el nombre real del cliente registrado, o usar fallback
    let nombreCliente = "Cliente Computadora Express";
    const clienteExistente = await Usuario.findOne({ email: usuarioEmail.trim().toLowerCase() });
    if (clienteExistente) {
      nombreCliente = clienteExistente.nombre;
    }

    // Generar PDF y enviar correo en segundo plano
    (async () => {
      try {
        const dummyUser = { nombre: nombreCliente, email: usuarioEmail };
        const pdfBuffer = await pdfGenerator.generarPDFServicio(nuevaOrden, dummyUser);
        await enviarCorreoReciboServicio({
          email: usuarioEmail,
          nombre: nombreCliente,
          orden: nuevaOrden,
          pdfBuffer,
        });
      } catch (err) {
        console.error("Error al enviar correo de recibo de servicio:", err);
      }
    })();

    res.status(201).json({ exito: true, orden: nuevaOrden });
  } catch (error) {
    console.error("Error al crear orden de servicio:", error);
    res.status(500).json({ exito: false, mensaje: "Error al crear la orden de servicio." });
  }
};

exports.obtenerTodosServicios = async (req, res) => {
  try {
    const servicios = await OrdenServicio.find().sort({ createdAt: -1 });
    res.json({ exito: true, servicios });
  } catch (error) {
    console.error("Error al obtener todos los servicios:", error);
    res.status(500).json({ exito: false, mensaje: "Error al listar las órdenes de servicio." });
  }
};

exports.actualizarServicio = async (req, res) => {
  try {
    const { id } = req.params;
    const { usuarioEmail, equipo, categoria, descripcion, estado, precioAproximado, tiempoEstimado, estadoPago } = req.body;

    const antes = await OrdenServicio.findById(id);
    if (!antes) {
      return res.status(404).json({ exito: false, mensaje: "Orden no encontrada." });
    }

    const orden = await OrdenServicio.findByIdAndUpdate(
      id,
      {
        usuarioEmail,
        equipo,
        categoria,
        descripcion,
        estado,
        precioAproximado,
        tiempoEstimado,
        estadoPago,
      },
      { new: true }
    );

    // Si cambió a pagado, generar PDF y enviar al cliente
    if (antes.estadoPago !== "pagado" && orden.estadoPago === "pagado") {
      (async () => {
        try {
          let nombreCliente = "Cliente Computadora Express";
          const clienteExistente = await Usuario.findOne({ email: orden.usuarioEmail.trim().toLowerCase() });
          if (clienteExistente) {
            nombreCliente = clienteExistente.nombre;
          }
          const dummyUser = { nombre: nombreCliente, email: orden.usuarioEmail };
          const pdfBuffer = await pdfGenerator.generarPDFServicio(orden, dummyUser);
          await enviarCorreoReciboServicio({
            email: orden.usuarioEmail,
            nombre: nombreCliente,
            orden: orden,
            pdfBuffer,
          });
        } catch (err) {
          console.error("Error al enviar correo de recibo pagado:", err);
        }
      })();
    }

    res.json({ exito: true, orden });
  } catch (error) {
    console.error("Error al actualizar orden de servicio:", error);
    res.status(500).json({ exito: false, mensaje: "Error al actualizar la orden de servicio." });
  }
};

exports.eliminarServicio = async (req, res) => {
  try {
    const { id } = req.params;
    const orden = await OrdenServicio.findByIdAndDelete(id);

    if (!orden) {
      return res.status(404).json({ exito: false, mensaje: "Orden no encontrada." });
    }

    res.json({ exito: true, mensaje: "Orden de servicio eliminada correctamente." });
  } catch (error) {
    console.error("Error al eliminar orden de servicio:", error);
    res.status(500).json({ exito: false, mensaje: "Error al eliminar la orden de servicio." });
  }
};

exports.descargarCompraPDF = async (req, res) => {
  try {
    const { id } = req.params;
    const compra = await Compra.findById(id);

    if (!compra) {
      return res.status(404).json({ exito: false, mensaje: "Compra no encontrada." });
    }

    if (compra.usuario.toString() !== req.usuario.id && req.usuario.rol !== "admin") {
      return res.status(403).json({ exito: false, mensaje: "No tienes permiso para descargar esta factura." });
    }

    const usuario = await Usuario.findById(compra.usuario);
    if (!usuario) {
      return res.status(404).json({ exito: false, mensaje: "Usuario no encontrado." });
    }

    const pdfBuffer = await pdfGenerator.generarPDFCompra(compra, usuario);
    const filename = `factura-FAC-${compra._id.toString().substring(18).toUpperCase()}.pdf`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=${filename}`);
    res.send(pdfBuffer);
  } catch (error) {
    console.error("Error al descargar PDF de compra:", error);
    res.status(500).json({ exito: false, mensaje: "Error al generar el PDF de la factura." });
  }
};

exports.descargarServicioPDF = async (req, res) => {
  try {
    const { id } = req.params;
    const orden = await OrdenServicio.findById(id);

    if (!orden) {
      return res.status(404).json({ exito: false, mensaje: "Orden de servicio no encontrada." });
    }

    if (req.usuario.rol !== "admin") {
      const usuario = await Usuario.findById(req.usuario.id);
      if (!usuario || usuario.email.toLowerCase() !== orden.usuarioEmail.toLowerCase()) {
        return res.status(403).json({ exito: false, mensaje: "No tienes permiso para ver este recibo." });
      }
    }

    let nombreCliente = "Cliente Computadora Express";
    const clienteExistente = await Usuario.findOne({ email: orden.usuarioEmail.trim().toLowerCase() });
    if (clienteExistente) {
      nombreCliente = clienteExistente.nombre;
    }

    const dummyUser = { nombre: nombreCliente, email: orden.usuarioEmail };
    const pdfBuffer = await pdfGenerator.generarPDFServicio(orden, dummyUser);
    const filename = `recibo-ORD-${orden.numeroOrden}.pdf`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=${filename}`);
    res.send(pdfBuffer);
  } catch (error) {
    console.error("Error al descargar PDF de servicio:", error);
    res.status(500).json({ exito: false, mensaje: "Error al generar el PDF del recibo." });
  }
};

exports.obtenerTodasCompras = async (req, res) => {
  try {
    const compras = await Compra.find()
      .populate("usuario", "nombre email")
      .sort({ createdAt: -1 });
    res.json({ exito: true, compras });
  } catch (error) {
    console.error("Error al obtener todas las compras:", error);
    res.status(500).json({ exito: false, mensaje: "Error al listar las compras." });
  }
};

exports.actualizarCompraAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { estadoPago } = req.body;

    const antes = await Compra.findById(id);
    if (!antes) {
      return res.status(404).json({ exito: false, mensaje: "Compra no encontrada." });
    }

    const compra = await Compra.findByIdAndUpdate(
      id,
      { estadoPago },
      { new: true }
    );

    // Si cambió a pagado, generar PDF y enviar factura por correo
    if (antes.estadoPago !== "pagado" && compra.estadoPago === "pagado") {
      const usuario = await Usuario.findById(compra.usuario);
      if (usuario) {
        (async () => {
          try {
            const pdfBuffer = await pdfGenerator.generarPDFCompra(compra, usuario);
            await enviarCorreoFacturaCompra({
              email: usuario.email,
              nombre: usuario.nombre,
              compraId: compra._id,
              pdfBuffer,
            });
          } catch (err) {
            console.error("Error al enviar correo de factura de compra autorizada:", err);
          }
        })();
      }
    }

    res.json({ exito: true, compra });
  } catch (error) {
    console.error("Error al actualizar estado de compra:", error);
    res.status(500).json({ exito: false, mensaje: "Error al actualizar la compra." });
  }
};
