const mongoose = require("mongoose");

const servicioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, "El nombre del servicio es obligatorio"],
      trim: true,
    },
    descripcion: {
      type: String,
      required: [true, "La descripción es obligatoria"],
      trim: true,
    },
    categoria: {
      type: String,
      required: true,
      enum: ["celulares", "computadores", "televisores", "impresoras", "portatiles", "otros"],
    },
    precioAproximado: {
      type: Number, // 0 = "según diagnóstico"
      default: 0,
      min: 0,
    },
    icono: {
      type: String, // nombre del ícono (Heroicons/FontAwesome)
      default: "wrench",
    },
    tiempoEstimado: {
      type: String, // ej: "1-2 días hábiles"
      trim: true,
    },
    activo: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Servicio", servicioSchema);
