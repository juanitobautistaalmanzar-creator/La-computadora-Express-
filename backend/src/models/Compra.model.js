const mongoose = require("mongoose");

const compraSchema = new mongoose.Schema(
  {
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Usuario",
      required: [true, "El usuario es obligatorio"],
    },
    items: [
      {
        productoId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Producto",
          required: [true, "El ID del producto es obligatorio"],
        },
        nombre: {
          type: String,
          required: [true, "El nombre del producto es obligatorio"],
        },
        cantidad: {
          type: Number,
          required: [true, "La cantidad es obligatoria"],
          min: [1, "La cantidad mínima es 1"],
        },
        precio: {
          type: Number,
          required: [true, "El precio es obligatorio"],
        },
      },
    ],
    total: {
      type: Number,
      required: [true, "El total es obligatorio"],
    },
    metodoEntrega: {
      type: String,
      enum: ["envio", "local"],
      default: "envio",
    },
    direccion: {
      type: String,
      trim: true,
    },
    estadoPago: {
      type: String,
      enum: ["pendiente", "pagado"],
      default: "pendiente",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Compra", compraSchema);
