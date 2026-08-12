const mongoose = require("mongoose");

const productoSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, "El nombre del producto es obligatorio"],
      trim: true,
    },
    descripcion: {
      type: String,
      required: [true, "La descripción es obligatoria"],
      trim: true,
    },
    precio: {
      type: Number,
      required: [true, "El precio es obligatorio"],
      min: 0,
    },
    categoria: {
      type: String,
      required: true,
      enum: [
        "celulares",
        "computadores",
        "portatiles",
        "televisores",
        "impresoras",
        "parlantes",
        "cables",
        "accesorios",
        "cargadores_portatil",
        "cargadores_celular",
        "otros",
      ],
    },
    marca: {
      type: String,
      trim: true,
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
    imagen: {
      type: String, // URL o ruta de la imagen (ej: /images/productos/celular-01.jpg)
      default: "",
    },
    imagenes: {
      type: [String],
      default: [],
    },
    destacado: {
      type: Boolean,
      default: false,
    },
    disponible: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Producto", productoSchema);
