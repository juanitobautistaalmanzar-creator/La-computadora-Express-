const express = require("express");
const router = express.Router();
const { crearMensajeContacto, obtenerMensajes } = require("../controllers/contacto.controller");
const { validarContacto } = require("../middlewares/validaciones");
const { verificarToken, esAdmin } = require("../middlewares/auth.middleware");

router.post("/", validarContacto, crearMensajeContacto);
router.get("/", verificarToken, esAdmin, obtenerMensajes); // pensado para el futuro panel de administración

module.exports = router;
