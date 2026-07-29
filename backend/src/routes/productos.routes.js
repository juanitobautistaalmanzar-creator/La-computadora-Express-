const express = require("express");
const router = express.Router();
const {
  obtenerProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} = require("../controllers/productos.controller");

const { verificarToken, esAdmin } = require("../middlewares/auth.middleware");

router.get("/", obtenerProductos);
router.get("/:id", obtenerProductoPorId);

// Rutas protegidas para administrador
router.post("/", verificarToken, esAdmin, crearProducto);
router.put("/:id", verificarToken, esAdmin, actualizarProducto);
router.delete("/:id", verificarToken, esAdmin, eliminarProducto);

module.exports = router;
