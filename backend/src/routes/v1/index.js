/**
 * Router agregador de la API v1
 * Monta todos los recursos bajo /api/v1
 */
const express = require("express");
const router = express.Router();

const healthRoutes = require("./health");
const productoRoutes = require("./productos");
const pedidoRoutes = require("./pedidos");
const inventarioRoutes = require("./inventario");
const utilidadRoutes = require("./utilidades");

router.use("/health", healthRoutes);
router.use("/productos", productoRoutes);
router.use("/pedidos", pedidoRoutes);
router.use("/inventario", inventarioRoutes);
router.use("/utilidades", utilidadRoutes);

module.exports = router;
