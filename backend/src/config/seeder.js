require("dotenv").config({ path: __dirname + "/../../.env" });
const mongoose = require("mongoose");
const Producto = require("../models/Producto.model");
const Servicio = require("../models/Servicio.model");
const Usuario = require("../models/Usuario.model");
const conectarDB = require("./db");

const productosSeed = [
  {
    nombre: "Gama media 128GB",
    descripcion: "Cámara dual · huella lateral",
    precio: 650000,
    categoria: "celulares",
    stock: 10,
    destacado: true,
  },
  {
    nombre: "Portátil 8GB / 256GB SSD",
    descripcion: "Ideal oficina y estudio",
    precio: 1450000,
    categoria: "portatiles",
    stock: 5,
    destacado: true,
  },
  {
    nombre: "Smart TV 43\"",
    descripcion: "Full HD · Android TV",
    precio: 980000,
    categoria: "televisores",
    stock: 4,
    destacado: true,
  },
  {
    nombre: "Parlante Bluetooth portátil",
    descripcion: "12h de batería · resistente a salpicaduras",
    precio: 120000,
    categoria: "parlantes",
    stock: 15,
    destacado: true,
  },
  {
    nombre: "Torre gamer básica",
    descripcion: "Ryzen 5 · 16GB · SSD 480GB",
    precio: 2100000,
    categoria: "computadores",
    stock: 3,
    destacado: true,
  },
  {
    nombre: "Cable USB-C reforzado",
    descripcion: "1.5m · carga rápida",
    precio: 25000,
    categoria: "cables",
    stock: 50,
    destacado: false,
  }
];

const serviciosSeed = [
  {
    nombre: "Pantallas, baterías y software",
    descripcion: "Cambio de pantalla, batería, puerto de carga y liberación de equipos.",
    categoria: "celulares",
    precioAproximado: 60000,
    tiempoEstimado: "1–2 días",
    icono: "cel",
  },
  {
    nombre: "Formateo y mantenimiento",
    descripcion: "Limpieza interna, cambio de disco a SSD, instalación de sistema operativo.",
    categoria: "computadores",
    precioAproximado: 80000,
    tiempoEstimado: "1–3 días",
    icono: "pc",
  },
  {
    nombre: "Diagnóstico y reparación",
    descripcion: "Cambio de teclado, bisagras, pantalla y optimización de rendimiento.",
    categoria: "portatiles",
    precioAproximado: 70000,
    tiempoEstimado: "2–4 días",
    icono: "port",
  },
  {
    nombre: "Reparación de panel y fuente",
    descripcion: "Diagnóstico de fuente de poder, tarjeta principal y panel de imagen.",
    categoria: "televisores",
    precioAproximado: 90000,
    tiempoEstimado: "2–5 días",
    icono: "tv",
  },
  {
    nombre: "Limpieza y calibración",
    descripcion: "Desatasco de cabezales, cambio de tinta/tóner y configuración en red.",
    categoria: "impresoras",
    precioAproximado: 50000,
    tiempoEstimado: "1–2 días",
    icono: "imp",
  }
];

const sembrarDatos = async () => {
  try {
    await conectarDB();

    // Limpiar colecciones anteriores
    await Producto.deleteMany();
    await Servicio.deleteMany();
    
    // Limpiar administradores anteriores para asegurar administrador único
    await Usuario.deleteMany({ rol: "admin" });
    console.log("🧹 Base de datos limpiada (Productos, Servicios y Admins).");

    // Insertar datos
    await Producto.insertMany(productosSeed);
    await Servicio.insertMany(serviciosSeed);
    
    // Sembrar administrador único
    await Usuario.create({
      nombre: "José Jimmy Roncancio",
      email: "jjimmyroncancio@gmail.com",
      password: process.env.ADMIN_SEED_PASSWORD || "AE34#Du9",
      rol: "admin"
    });
    console.log("🌱 Datos iniciales y Administrador Único sembrados con éxito.");

    mongoose.connection.close();
    console.log("🔌 Conexión cerrada.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error al sembrar los datos:", error.message);
    process.exit(1);
  }
};

sembrarDatos();
