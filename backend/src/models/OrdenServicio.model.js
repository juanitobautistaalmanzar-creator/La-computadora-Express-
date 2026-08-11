const mongoose = require("mongoose");

const ordenServicioSchema = new mongoose.Schema(
  {
    usuarioEmail: {
      type: String,
      required: [true, "El correo electrónico del cliente es obligatorio"],
      lowercase: true,
      trim: true,
    },
    numeroOrden: {
      type: String,
      required: [true, "El número de orden es obligatorio"],
      unique: true,
      trim: true,
    },
    equipo: {
      type: String,
      required: [true, "El nombre del equipo es obligatorio"],
      trim: true,
    },
    categoria: {
      type: String,
      required: [true, "La categoría es obligatoria"],
      enum: ["portatil", "celular", "tv", "impresora", "otros"],
      default: "portatil",
    },
    descripcion: {
      type: String,
      required: [true, "La descripción del daño/falla es obligatoria"],
      trim: true,
    },
    estado: {
      type: String,
      required: [true, "El estado es obligatorio"],
      enum: ["en diagnostico", "en reparacion", "listo para entrega"],
      default: "en diagnostico",
    },
    precioAproximado: {
      type: Number,
      default: 0,
    },
    tiempoEstimado: {
      type: String,
      default: "1-2 días",
    },
    estadoPago: {
      type: String,
      enum: ["pendiente", "pagado"],
      default: "pendiente",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("OrdenServicio", ordenServicioSchema);
