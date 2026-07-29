const Usuario = require("../models/Usuario.model");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "clave_secreta_computadora_express";

const registro = async (req, res) => {
  const { nombre, email, password } = req.body;

  try {
    const usuarioExistente = await Usuario.findOne({ email });
    if (usuarioExistente) {
      return res.status(400).json({ exito: false, mensaje: "El correo electrónico ya está registrado" });
    }

    const nuevoUsuario = await Usuario.create({
      nombre,
      email,
      password,
      rol: "cliente",
    });

    res.status(201).json({
      exito: true,
      mensaje: "Cliente registrado con éxito",
      usuario: {
        id: nuevoUsuario._id,
        nombre: nuevoUsuario.nombre,
        email: nuevoUsuario.email,
        rol: nuevoUsuario.rol,
      },
    });
  } catch (error) {
    res.status(500).json({ exito: false, mensaje: "Error al registrar el usuario", error: error.message });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const usuario = await Usuario.findOne({ email });
    if (!usuario) {
      return res.status(401).json({ exito: false, mensaje: "Credenciales incorrectas" });
    }

    const esPasswordValida = await usuario.compararPassword(password);
    if (!esPasswordValida) {
      return res.status(401).json({ exito: false, mensaje: "Credenciales incorrectas" });
    }

    const token = jwt.sign(
      { id: usuario._id, rol: usuario.rol, nombre: usuario.nombre },
      JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.json({
      exito: true,
      mensaje: "Inicio de sesión exitoso",
      token,
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    res.status(500).json({ exito: false, mensaje: "Error al iniciar sesión", error: error.message });
  }
};

module.exports = {
  registro,
  login,
};
