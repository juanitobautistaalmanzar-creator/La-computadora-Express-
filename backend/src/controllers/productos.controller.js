const Producto = require("../models/Producto.model");

// GET /api/productos  -> lista todos, con filtros opcionales ?categoria=celulares&destacado=true
const obtenerProductos = async (req, res) => {
  try {
    const { categoria, destacado, disponible } = req.query;
    const filtro = {};

    if (categoria) filtro.categoria = categoria;
    if (destacado) filtro.destacado = destacado === "true";
    if (disponible) filtro.disponible = disponible === "true";

    const productos = await Producto.find(filtro).sort({ createdAt: -1 });
    res.json({ exito: true, total: productos.length, productos });
  } catch (error) {
    res.status(500).json({ exito: false, mensaje: "Error al obtener productos", error: error.message });
  }
};

// GET /api/productos/:id
const obtenerProductoPorId = async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) {
      return res.status(404).json({ exito: false, mensaje: "Producto no encontrado" });
    }
    res.json({ exito: true, producto });
  } catch (error) {
    res.status(500).json({ exito: false, mensaje: "Error al obtener el producto", error: error.message });
  }
};

// POST /api/productos
const crearProducto = async (req, res) => {
  try {
    const nuevoProducto = await Producto.create(req.body);
    res.status(201).json({ exito: true, producto: nuevoProducto });
  } catch (error) {
    res.status(400).json({ exito: false, mensaje: "Error al crear el producto", error: error.message });
  }
};

// PUT /api/productos/:id
const actualizarProducto = async (req, res) => {
  try {
    const producto = await Producto.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!producto) {
      return res.status(404).json({ exito: false, mensaje: "Producto no encontrado" });
    }
    res.json({ exito: true, producto });
  } catch (error) {
    res.status(400).json({ exito: false, mensaje: "Error al actualizar el producto", error: error.message });
  }
};

// DELETE /api/productos/:id
const eliminarProducto = async (req, res) => {
  try {
    const producto = await Producto.findByIdAndDelete(req.params.id);
    if (!producto) {
      return res.status(404).json({ exito: false, mensaje: "Producto no encontrado" });
    }
    res.json({ exito: true, mensaje: "Producto eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ exito: false, mensaje: "Error al eliminar el producto", error: error.message });
  }
};

module.exports = {
  obtenerProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
};
