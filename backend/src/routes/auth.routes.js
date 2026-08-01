const express = require("express");
const router = express.Router();
const {
  registro,
  login,
  solicitarRestablecerPassword,
  restablecerPassword,
} = require("../controllers/auth.controller");
const {
  validarRegistro,
  validarLogin,
  validarSolicitudRestablecer,
  validarCambioPassword,
} = require("../middlewares/validaciones");

router.post("/registro", validarRegistro, registro);
router.post("/login", validarLogin, login);
router.post("/solicitar-restablecer", validarSolicitudRestablecer, solicitarRestablecerPassword);
router.post("/restablecer-password", validarCambioPassword, restablecerPassword);

module.exports = router;
