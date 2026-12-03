/**
 * Controlador de pedidos
 * Implementa RN01 (adelanto 50%) y RN02 (48h anticipación) vía servicio
 * Dispara notificación FCM al cambiar estado (solo admin)
 */
const pedidoService = require("../services/pedidoService");
const fcmService = require("../services/fcmService");

async function crearPedido(req, res) {
  try {
    const datosPedido = req.body;
    const usuario = req.usuario || null;

    const resultado = await pedidoService.crearPedido(datosPedido, usuario);

    if (!resultado.success) {
      if (resultado.error === "validacion") {
        return res.status(400).json({
          success: false,
          codigo: resultado.codigo,
          mensaje: resultado.mensaje,
        });
      }
      return res.status(500).json({
        success: false,
        error: resultado.mensaje || "Error creando pedido",
      });
    }

    res.status(201).json({
      success: true,
      pedido: resultado.pedido,
      adelanto_requerido: resultado.adelanto_requerido,
      mensaje:
        resultado.estado_inicial === "Confirmado"
          ? "Pedido creado y confirmado (adelanto del 50% pagado)"
          : "Pedido creado en estado Pendiente de pago. Completa el 50% de adelanto para confirmar.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Error creando pedido",
    });
  }
}

async function listarPedidosPorUsuario(req, res) {
  try {
    const { uid } = req.params;

    // Solo el propio usuario o un admin puede ver los pedidos
    if (req.usuario.rol !== "admin" && req.usuario.uid !== uid) {
      return res.status(403).json({
        success: false,
        error: "Acceso denegado",
        mensaje: "Solo puedes ver tus propios pedidos",
      });
    }

    const resultado = await pedidoService.listarPedidosPorUsuario(uid);
    res.status(200).json({ success: true, ...resultado });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Error listando pedidos",
    });
  }
}

async function actualizarEstadoPedido(req, res) {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    if (!estado) {
      return res.status(400).json({
        success: false,
        error: "Estado requerido",
        mensaje: "Se debe proporcionar el campo 'estado'",
      });
    }

    const resultado = await pedidoService.actualizarEstadoPedido(id, estado);

    if (!resultado.success) {
      if (resultado.error === "validacion") {
        return res.status(400).json({
          success: false,
          mensaje: resultado.mensaje,
        });
      }
      return res.status(404).json({
        success: false,
        error: "Pedido no encontrado",
      });
    }

    const pedido = resultado.pedido;

    // Disparar notificación push FCM al cliente
    try {
      const pedidoCompleto = await pedidoService.obtenerPedidoPorId(id);
      if (pedidoCompleto.success && pedidoCompleto.pedido) {
        // Buscar fcm_token del usuario en la colección usuarios
        const { db } = require("../config/firebase");
        const usuarioDoc = await db
          .collection("usuarios")
          .doc(pedidoCompleto.pedido.usuario_id)
          .get();

        let fcmToken = null;
        if (usuarioDoc.exists) {
          fcmToken = usuarioDoc.data().fcm_token;
        }

        if (fcmToken) {
          await fcmService.notificarEstadoPedido(fcmToken, {
            ...pedidoCompleto.pedido,
            id,
          });
        }
      }
    } catch (fcmError) {
      // No fallar la petición si falla el push
      console.error("[PedidoController] Error enviando push FCM:", fcmError.message);
    }

    res.status(200).json({
      success: true,
      pedido,
      mensaje: "Estado del pedido actualizado. Notificación push enviada al cliente.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Error actualizando estado del pedido",
    });
  }
}

module.exports = {
  crearPedido,
  listarPedidosPorUsuario,
  actualizarEstadoPedido,
};
