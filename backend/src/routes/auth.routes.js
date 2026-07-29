const express = require("express");
const router = express.Router();
const { registro, login } = require("../controllers/auth.controller");
const { validarRegistro, validarLogin } = require("../middlewares/validaciones");

router.post("/registro", validarRegistro, registro);
router.post("/login", validarLogin, login);

module.exports = router;
