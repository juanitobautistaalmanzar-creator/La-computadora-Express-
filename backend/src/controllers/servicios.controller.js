const Servicio = require("../models/Servicio.model");

// GET /api/servicios  -> ?categoria=celulares&activo=true
const obtenerServicios = async (req, res) => {
  try {
    const { categoria, activo } = req.query;
    const filtro = {};

    if (categoria) filtro.categoria = categoria;
    if (activo) filtro.activo = activo === "true";

    const servicios = await Servicio.find(filtro).sort({ createdAt: -1 });
    res.json({ exito: true, total: servicios.length, servicios });
  } catch (error) {
    res.status(500).json({ exito: false, mensaje: "Error al obtener servicios", error: error.message });
  }
};

// GET /api/servicios/:id
const obtenerServicioPorId = async (req, res) => {
  try {
    const servicio = await Servicio.findById(req.params.id);
    if (!servicio) {
      return res.status(404).json({ exito: false, mensaje: "Servicio no encontrado" });
    }
    res.json({ exito: true, servicio });
  } catch (error) {
    res.status(500).json({ exito: false, mensaje: "Error al obtener el servicio", error: error.message });
  }
};

// POST /api/servicios
const crearServicio = async (req, res) => {
  try {
    const nuevoServicio = await Servicio.create(req.body);
    res.status(201).json({ exito: true, servicio: nuevoServicio });
  } catch (error) {
    res.status(400).json({ exito: false, mensaje: "Error al crear el servicio", error: error.message });
  }
};

// PUT /api/servicios/:id
const actualizarServicio = async (req, res) => {
  try {
    const servicio = await Servicio.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!servicio) {
      return res.status(404).json({ exito: false, mensaje: "Servicio no encontrado" });
    }
    res.json({ exito: true, servicio });
  } catch (error) {
    res.status(400).json({ exito: false, mensaje: "Error al actualizar el servicio", error: error.message });
  }
};

// DELETE /api/servicios/:id
const eliminarServicio = async (req, res) => {
  try {
    const servicio = await Servicio.findByIdAndDelete(req.params.id);
    if (!servicio) {
      return res.status(404).json({ exito: false, mensaje: "Servicio no encontrado" });
    }
    res.json({ exito: true, mensaje: "Servicio eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ exito: false, mensaje: "Error al eliminar el servicio", error: error.message });
  }
};

module.exports = {
  obtenerServicios,
  obtenerServicioPorId,
  crearServicio,
  actualizarServicio,
  eliminarServicio,
};
