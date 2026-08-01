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

const solicitarRestablecerPassword = async (req, res) => {
  const { email } = req.body;
  const crypto = require("crypto");
  const { enviarCorreoRestablecerPassword } = require("../config/mailer");

  try {
    const usuario = await Usuario.findOne({ email });
    if (!usuario) {
      // Por seguridad, retornamos el mismo mensaje para evitar enumeración de usuarios
      return res.json({
        exito: true,
        mensaje: "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.",
      });
    }

    // Generar token y guardar expiración (1 hora)
    const token = crypto.randomBytes(20).toString("hex");
    usuario.restablecerPasswordToken = token;
    usuario.restablecerPasswordExpiracion = Date.now() + 3600000;
    await usuario.save();

    // Enviar correo en segundo plano
    enviarCorreoRestablecerPassword({
      email: usuario.email,
      nombre: usuario.nombre,
      token,
    }).catch((errorCorreo) => {
      console.error("⚠️ El correo de recuperación no pudo enviarse:", errorCorreo.message);
    });

    res.json({
      exito: true,
      mensaje: "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.",
    });
  } catch (error) {
    console.error("Error en solicitarRestablecerPassword:", error);
    res.status(500).json({
      exito: false,
      mensaje: "Ocurrió un error al procesar la solicitud de recuperación.",
      error: error.message,
    });
  }
};

const restablecerPassword = async (req, res) => {
  const { token, password } = req.body;

  try {
    const usuario = await Usuario.findOne({
      restablecerPasswordToken: token,
      restablecerPasswordExpiracion: { $gt: Date.now() },
    });

    if (!usuario) {
      return res.status(400).json({
        exito: false,
        mensaje: "El enlace de recuperación es inválido o ha expirado.",
      });
    }

    // Guardar nueva contraseña (pre('save') se encargará de encriptarla)
    usuario.password = password;
    usuario.restablecerPasswordToken = undefined;
    usuario.restablecerPasswordExpiracion = undefined;
    await usuario.save();

    res.json({
      exito: true,
      mensaje: "Tu contraseña ha sido restablecida con éxito. Ya puedes iniciar sesión.",
    });
  } catch (error) {
    console.error("Error en restablecerPassword:", error);
    res.status(500).json({
      exito: false,
      mensaje: "Error al restablecer la contraseña.",
      error: error.message,
    });
  }
};

module.exports = {
  registro,
  login,
  solicitarRestablecerPassword,
  restablecerPassword,
};
