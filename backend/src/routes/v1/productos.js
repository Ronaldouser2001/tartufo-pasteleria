/**
 * Rutas de productos
 * GET público: listar productos disponibles
 */
const express = require("express");
const router = express.Router();
const productoController = require("../../controllers/productoController");

router.get("/", productoController.listarProductos);

module.exports = router;
