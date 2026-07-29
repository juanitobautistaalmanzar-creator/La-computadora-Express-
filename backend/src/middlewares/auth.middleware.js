const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "clave_secreta_computadora_express";

const verificarToken = (req, res, next) => {
  const tokenHeader = req.header("Authorization");
  if (!tokenHeader) {
    return res.status(401).json({ exito: false, mensaje: "Acceso denegado. No se proporcionó un token." });
  }

  // Esperar formato "Bearer <token>"
  const partes = tokenHeader.split(" ");
  if (partes.length !== 2 || partes[0] !== "Bearer") {
    return res.status(401).json({ exito: false, mensaje: "Formato de token inválido. Debe ser Bearer <token>." });
  }

  const token = partes[1];

  try {
    const verificado = jwt.verify(token, JWT_SECRET);
    req.usuario = verificado; // Guarda el payload: { id, rol, nombre }
    next();
  } catch (error) {
    res.status(401).json({ exito: false, mensaje: "Token inválido o expirado." });
  }
};

const esAdmin = (req, res, next) => {
  if (!req.usuario || req.usuario.rol !== "admin") {
    return res.status(403).json({ exito: false, mensaje: "Acceso denegado. Requiere privilegios de administrador." });
  }
  next();
};

const esCliente = (req, res, next) => {
  if (!req.usuario || req.usuario.rol !== "cliente") {
    return res.status(403).json({ exito: false, mensaje: "Acceso denegado. Requiere rol de cliente." });
  }
  next();
};

module.exports = {
  verificarToken,
  esAdmin,
  esCliente,
};
