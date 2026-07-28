const Contacto = require("../models/Contacto.model");
const { enviarCorreoContacto } = require("../config/mailer");

// POST /api/contacto
const crearMensajeContacto = async (req, res) => {
  const { nombre, correo, telefono, mensaje } = req.body;

  try {
    const nuevoMensaje = await Contacto.create({ nombre, correo, telefono, mensaje });

    // Intentamos enviar el correo, pero si falla no bloqueamos la respuesta al cliente
    try {
      await enviarCorreoContacto({ nombre, correo, telefono, mensaje });
    } catch (errorCorreo) {
      console.error("⚠️ El mensaje se guardó pero el correo no pudo enviarse:", errorCorreo.message);
    }

    res.status(201).json({
      exito: true,
      mensaje: "¡Gracias por escribirnos! Te contactaremos pronto.",
      contacto: nuevoMensaje,
    });
  } catch (error) {
    res.status(500).json({ exito: false, mensaje: "Error al guardar el mensaje", error: error.message });
  }
};

// GET /api/contacto  (uso interno/futuro panel de administración)
const obtenerMensajes = async (req, res) => {
  try {
    const mensajes = await Contacto.find().sort({ createdAt: -1 });
    res.json({ exito: true, total: mensajes.length, mensajes });
  } catch (error) {
    res.status(500).json({ exito: false, mensaje: "Error al obtener mensajes", error: error.message });
  }
};

module.exports = { crearMensajeContacto, obtenerMensajes };
