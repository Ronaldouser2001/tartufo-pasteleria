/**
 * Rutas de utilidades
 * POST /consulta-doc - consulta DNI/RUC Perú (público, con fallback simulado)
 */
const express = require("express");
const router = express.Router();
const utilidadController = require("../../controllers/utilidadController");

router.post("/consulta-doc", utilidadController.consultaDoc);

module.exports = router;
