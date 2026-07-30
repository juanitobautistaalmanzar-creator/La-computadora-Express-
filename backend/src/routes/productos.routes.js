const express = require("express");
const router = express.Router();
const multer = require("multer");
const cloudinary = require("../config/cloudinary");
const {
  obtenerProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} = require("../controllers/productos.controller");
const { verificarToken, esAdmin } = require("../middlewares/auth.middleware");

// Configurar multer en memoria
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Máximo 5MB
});

// Rutas públicas
router.get("/", obtenerProductos);
router.get("/:id", obtenerProductoPorId);

// Endpoint para subir imágenes a Cloudinary (protegido)
router.post("/upload", verificarToken, esAdmin, upload.single("imagen"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ exito: false, mensaje: "No se proporcionó ningún archivo de imagen." });
    }

    // Subida mediante stream a Cloudinary
    const uploadStream = (buffer) => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "computadora_express" },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );
        stream.end(buffer);
      });
    };

    const resultado = await uploadStream(req.file.buffer);

    res.json({
      exito: true,
      mensaje: "Imagen subida correctamente",
      url: resultado.secure_url,
    });
  } catch (error) {
    console.error("Error al subir a Cloudinary:", error);
    res.status(500).json({
      exito: false,
      mensaje: "Error al subir la imagen a la nube.",
      error: error.message,
    });
  }
});

// Rutas protegidas de administrador
router.post("/", verificarToken, esAdmin, crearProducto);
router.put("/:id", verificarToken, esAdmin, actualizarProducto);
router.delete("/:id", verificarToken, esAdmin, eliminarProducto);

module.exports = router;
