require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const conectarDB = require("./src/config/db");

const productosRoutes = require("./src/routes/productos.routes");
const serviciosRoutes = require("./src/routes/servicios.routes");
const contactoRoutes = require("./src/routes/contacto.routes");
const authRoutes = require("./src/routes/auth.routes");
const historialRoutes = require("./src/routes/historial.routes");

const app = express();

// Conexión a la base de datos
conectarDB();

// Seguridad: Cabeceras HTTP seguras (Helmet)
app.use(helmet());

// Limitador de peticiones (Rate Limiting) para prevenir ataques de fuerza bruta
const limitadorAuth = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 20, // Máximo 20 intentos por IP
  message: {
    exito: false,
    mensaje: "Demasiados intentos desde esta dirección IP. Por favor reintenta en 15 minutos.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const limitadorContacto = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // Máximo 5 envíos por IP
  message: {
    exito: false,
    mensaje: "Has enviado demasiados mensajes. Por favor espera 15 minutos para volver a intentar.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Middlewares globales
const allowedOrigins = [
  process.env.FRONTEND_URL,
  "https://lacomputadoraexpress.shop",
  "https://www.lacomputadoraexpress.shop",
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  "http://localhost:5173",
  "http://127.0.0.1:5173"
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || allowedOrigins.includes("*") || process.env.FRONTEND_URL === "*") {
        callback(null, true);
      } else {
        callback(new Error("No permitido por CORS"));
      }
    },
    credentials: true
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sanitización de datos contra Inyección NoSQL (prohíbe uso malicioso de $ o . en entradas)
const mongoSanitize = require("express-mongo-sanitize");
app.use(mongoSanitize());

// Ruta de prueba
app.get("/", (req, res) => {
  res.json({ mensaje: "🚀 API de Computadora Express funcionando correctamente" });
});

// Rutas principales protegidas con rate limiters específicos
app.use("/api/productos", productosRoutes);
app.use("/api/servicios", serviciosRoutes);
app.use("/api/contacto", limitadorContacto, contactoRoutes);
app.use("/api/auth", limitadorAuth, authRoutes);
app.use("/api/historial", historialRoutes);

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ exito: false, mensaje: "Ruta no encontrada" });
});

// Manejo de errores generales (evita filtrar detalles internos en producción)
app.use((err, req, res, next) => {
  console.error("Error no controlado:", err.stack);
  res.status(500).json({ exito: false, mensaje: "Error interno del servidor" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en el puerto ${PORT}`);
});
