const express = require("express");
const router = express.Router();
const {
  obtenerServicios,
  obtenerServicioPorId,
  crearServicio,
  actualizarServicio,
  eliminarServicio,
} = require("../controllers/servicios.controller");

const { verificarToken, esAdmin } = require("../middlewares/auth.middleware");

router.get("/", obtenerServicios);
router.get("/:id", obtenerServicioPorId);

// Rutas protegidas para administrador
router.post("/", verificarToken, esAdmin, crearServicio);
router.put("/:id", verificarToken, esAdmin, actualizarServicio);
router.delete("/:id", verificarToken, esAdmin, eliminarServicio);

module.exports = router;
