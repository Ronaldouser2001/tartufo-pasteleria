/**
 * Servicio de Firebase Cloud Messaging (FCM)
 * Envía notificaciones push a clientes cuando cambia el estado de su pedido
 */
const { messaging } = require("../config/firebase");

/**
 * Envía una notificación push a un token FCM
 */
async function enviarNotificacionPush(fcmToken, datos) {
  if (!fcmToken) {
    console.warn("[FCMService] No hay fcm_token configurado para este cliente");
    return { success: false, motivo: "Token FCM no disponible" };
  }

  const mensaje = {
    token: fcmToken,
    notification: {
      title: datos.titulo || "Tartufo - Actualización de tu pedido",
      body: datos.cuerpo || "Tu pedido ha cambiado de estado.",
      imageUrl: datos.imagenUrl || undefined,
    },
    data: {
      tipo: datos.tipo || "estado_pedido",
      pedido_id: datos.pedido_id || "",
      estado: datos.estado || "",
      click_action: "FLUTTER_NOTIFICATION_CLICK",
      ...datos.dataExtra,
    },
    android: {
      priority: "high",
      notification: {
        sound: "default",
        channelId: "pedidos_tartufo",
      },
    },
    apns: {
      payload: {
        aps: {
          sound: "default",
        },
      },
    },
  };

  try {
    const respuesta = await messaging.send(mensaje);
    console.log("[FCMService] Notificación enviada:", respuesta);
    return { success: true, messageId: respuesta };
  } catch (error) {
    console.error("[FCMService] Error enviando notificación:", error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Notifica cambio de estado de pedido al cliente
 */
async function notificarEstadoPedido(fcmToken, pedido) {
  const titulosPorEstado = {
    "Pendiente de pago": "Pago pendiente",
    Confirmado: "Pedido confirmado",
    "En preparación": "Tu torta está en preparación",
    "Listo para entrega": "Tu pedido está listo para entrega",
  };

  const cuerposPorEstado = {
    "Pendiente de pago": "Recuerda completar el pago del 50% de adelanto para confirmar tu pedido.",
    Confirmado: "¡Tu pedido ha sido confirmado! Gracias por confiar en Tartufo.",
    "En preparación": "Nuestros pasteleros ya están elaborando tu torta personalizada.",
    "Listo para entrega": "Tu pedido está listo. Puedes pasar a recogerlo o coordinar la entrega.",
  };

  return await enviarNotificacionPush(fcmToken, {
    titulo: titulosPorEstado[pedido.estado] || "Actualización de tu pedido",
    cuerpo: cuerposPorEstado[pedido.estado] || "Tu pedido ha cambiado de estado.",
    tipo: "estado_pedido",
    pedido_id: pedido.id || "",
    estado: pedido.estado || "",
    imagenUrl: pedido.imagen_url || undefined,
  });
}

module.exports = {
  enviarNotificacionPush,
  notificarEstadoPedido,
};
