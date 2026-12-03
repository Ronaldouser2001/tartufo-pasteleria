/**
 * Rutas de pedidos
 * Requiere autenticación Firebase (Bearer token)
 * PATCH de estado solo para rol admin
 */
const express = require("express");
const router = express.Router();
const { autenticarFirebase } = require("../../middlewares/auth");
const { esAdmin } = require("../../middlewares/admin");
const pedidoController = require("../../controllers/pedidoController");

/**
 * POST /api/v1/pedidos
 * Crea un pedido validando RN01 y RN02
 */
router.post("/", autenticarFirebase, pedidoController.crearPedido);

/**
 * GET /api/v1/pedidos/usuario/:uid
 * Historial de pedidos del cliente autenticado
 */
router.get(
  "/usuario/:uid",
  autenticarFirebase,
  pedidoController.listarPedidosPorUsuario
);

/**
 * PATCH /api/v1/pedidos/:id/estado
 * Solo admin. Actualiza estado y dispara push FCM
 */
router.patch(
  "/:id/estado",
  autenticarFirebase,
  esAdmin,
  pedidoController.actualizarEstadoPedido
);

module.exports = router;
