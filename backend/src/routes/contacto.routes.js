const express = require("express");
const router = express.Router();
const { crearMensajeContacto, obtenerMensajes } = require("../controllers/contacto.controller");
const { validarContacto } = require("../middlewares/validaciones");

router.post("/", validarContacto, crearMensajeContacto);
router.get("/", obtenerMensajes); // pensado para el futuro panel de administración

module.exports = router;
