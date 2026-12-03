/**
 * Middleware para manejar resultados de express-validator
 * Devuelve errores de validación de forma estructurada
 */
const { validationResult } = require("express-validator");

function validarCampos(req, res, next) {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    return res.status(400).json({
      error: "Error de validación",
      detalles: errores.array().map((e) => ({
        campo: e.param,
        mensaje: e.msg,
        valor: e.value,
      })),
    });
  }
  next();
}

module.exports = { validarCampos };
