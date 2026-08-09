const Compra = require("../models/Compra.model");
const OrdenServicio = require("../models/OrdenServicio.model");
const Usuario = require("../models/Usuario.model");

// === CONTROLADORES DE COMPRAS (CLIENTES) ===

exports.crearCompra = async (req, res) => {
  try {
    const { items, total, metodoEntrega, direccion } = req.body;

    if (!items || items.length === 0 || !total) {
      return res.status(400).json({ exito: false, mensaje: "Datos de compra incompletos." });
    }

    const nuevaCompra = new Compra({
      usuario: req.usuario.id,
      items,
      total,
      metodoEntrega,
      direccion,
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
    const { usuarioEmail, equipo, categoria, descripcion, estado, precioAproximado, tiempoEstimado } = req.body;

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
      },
      { new: true }
    );

    if (!orden) {
      return res.status(404).json({ exito: false, mensaje: "Orden no encontrada." });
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
