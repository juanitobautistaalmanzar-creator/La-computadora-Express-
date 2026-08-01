const { body, validationResult } = require("express-validator");

const validarContacto = [
  body("nombre")
    .trim()
    .notEmpty()
    .withMessage("El nombre es obligatorio")
    .isLength({ min: 2, max: 100 })
    .withMessage("El nombre debe tener entre 2 y 100 caracteres"),

  body("correo")
    .trim()
    .notEmpty()
    .withMessage("El correo es obligatorio")
    .isEmail()
    .withMessage("El correo no es válido"),

  body("telefono")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ min: 7, max: 15 })
    .withMessage("El teléfono debe tener entre 7 y 15 dígitos"),

  body("mensaje")
    .trim()
    .notEmpty()
    .withMessage("El mensaje es obligatorio")
    .isLength({ min: 5, max: 1000 })
    .withMessage("El mensaje debe tener entre 5 y 1000 caracteres"),

  (req, res, next) => {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({
        exito: false,
        errores: errores.array().map((e) => e.msg),
      });
    }
    next();
  },
];

const validarRegistro = [
  body("nombre")
    .trim()
    .notEmpty()
    .withMessage("El nombre es obligatorio")
    .isLength({ min: 2, max: 100 })
    .withMessage("El nombre debe tener entre 2 y 100 caracteres"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("El correo electrónico es obligatorio")
    .isEmail()
    .withMessage("El correo electrónico no es válido"),

  body("password")
    .trim()
    .notEmpty()
    .withMessage("La contraseña es obligatoria")
    .isLength({ min: 6 })
    .withMessage("La contraseña debe tener al menos 6 caracteres"),

  (req, res, next) => {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({
        exito: false,
        errores: errores.array().map((e) => e.msg),
      });
    }
    next();
  },
];

const validarLogin = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("El correo electrónico es obligatorio")
    .isEmail()
    .withMessage("El correo electrónico no es válido"),

  body("password")
    .trim()
    .notEmpty()
    .withMessage("La contraseña es obligatoria"),

  (req, res, next) => {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({
        exito: false,
        errores: errores.array().map((e) => e.msg),
      });
    }
    next();
  },
];

const validarSolicitudRestablecer = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("El correo electrónico es obligatorio")
    .isEmail()
    .withMessage("El correo electrónico no es válido"),

  (req, res, next) => {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({
        exito: false,
        errores: errores.array().map((e) => e.msg),
      });
    }
    next();
  },
];

const validarCambioPassword = [
  body("token")
    .trim()
    .notEmpty()
    .withMessage("El token es obligatorio"),

  body("password")
    .trim()
    .notEmpty()
    .withMessage("La contraseña es obligatoria")
    .isLength({ min: 6 })
    .withMessage("La contraseña debe tener al menos 6 caracteres"),

  (req, res, next) => {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({
        exito: false,
        errores: errores.array().map((e) => e.msg),
      });
    }
    next();
  },
];

module.exports = {
  validarContacto,
  validarRegistro,
  validarLogin,
  validarSolicitudRestablecer,
  validarCambioPassword,
};

