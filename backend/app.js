require("dotenv").config();
//Codigo temporal
console.log("MONGO_URI leído:", process.env.MONGO_URI);
const express = require("express");
const cors = require("cors");
const conectarDB = require("./src/config/db");

const productosRoutes = require("./src/routes/productos.routes");
const serviciosRoutes = require("./src/routes/servicios.routes");
const contactoRoutes = require("./src/routes/contacto.routes");
const authRoutes = require("./src/routes/auth.routes");

const app = express();

// Conexión a la base de datos
conectarDB();

// Middlewares globales
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*",
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ruta de prueba
app.get("/", (req, res) => {
  res.json({ mensaje: "🚀 API de Computadora Express funcionando correctamente" });
});

// Rutas principales
app.use("/api/productos", productosRoutes);
app.use("/api/servicios", serviciosRoutes);
app.use("/api/contacto", contactoRoutes);
app.use("/api/auth", authRoutes);

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ exito: false, mensaje: "Ruta no encontrada" });
});

// Manejo de errores generales
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ exito: false, mensaje: "Error interno del servidor" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});
