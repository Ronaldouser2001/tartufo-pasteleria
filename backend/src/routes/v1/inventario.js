/**
 * Rutas de inventario
 * GET /alertas - solo admin. Filtra insumos con bajo stock (RN04)
 */
const express = require("express");
const router = express.Router();
const { autenticarFirebase } = require("../../middlewares/auth");
const { esAdmin } = require("../../middlewares/admin");
const insumoController = require("../../controllers/insumoController");

router.get(
  "/alertas",
  autenticarFirebase,
  esAdmin,
  insumoController.obtenerAlertasInventario
);

module.exports = router;
