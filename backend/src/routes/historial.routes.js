const express = require("express");
const router = express.Router();
const controller = require("../controllers/historial.controller");
const { verificarToken, esAdmin } = require("../middlewares/auth.middleware");

// === RUTAS PÚBLICAS ===
router.get("/public/lookup/:numero", controller.publicLookup);

// === RUTAS PROTEGIDAS (CLIENTES) ===
router.post("/compras", verificarToken, controller.crearCompra);
router.get("/compras", verificarToken, controller.obtenerMisCompras);
router.get("/servicios", verificarToken, controller.obtenerMisServicios);

// === RUTAS PROTEGIDAS (ADMIN) ===
router.post("/servicios/admin", verificarToken, esAdmin, controller.crearOrdenServicio);
router.get("/servicios/admin", verificarToken, esAdmin, controller.obtenerTodosServicios);
router.put("/servicios/admin/:id", verificarToken, esAdmin, controller.actualizarServicio);
router.delete("/servicios/admin/:id", verificarToken, esAdmin, controller.eliminarServicio);
router.get("/compras/admin", verificarToken, esAdmin, controller.obtenerTodasCompras);
router.put("/compras/admin/:id", verificarToken, esAdmin, controller.actualizarCompraAdmin);

// === RUTAS DE DESCARGA PDF ===
router.get("/compras/:id/pdf", verificarToken, controller.descargarCompraPDF);
router.get("/servicios/:id/pdf", verificarToken, controller.descargarServicioPDF);

module.exports = router;
