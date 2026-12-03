/**
 * Servicio de pedidos
 * Implementa reglas de negocio RN01 (adelanto 50%) y RN02 (anticipación mínima 48h)
 */
const { db } = require("../config/firebase");

const COLECCION_PEDIDOS = "pedidos";

const HORAS_MINIMO_ANTICIPACION = 48;
const PORCENTAJE_ADELANTO = 0.5;

/**
 * Calcula el adelanto obligatorio (50% del total)
 */
function calcularAdelanto(total) {
  return Math.round(Number(total) * PORCENTAJE_ADELANTO * 100) / 100;
}

/**
 * Valida que la fecha de entrega sea al menos 48 horas después de ahora (RN02)
 */
function validarAnticipacionMinima(fechaEntrega) {
  const ahora = new Date();
  const entrega = new Date(fechaEntrega);
  const diferenciaHoras = (entrega - ahora) / (1000 * 60 * 60);

  if (diferenciaHoras < HORAS_MINIMO_ANTICIPACION) {
    return {
      valido: false,
      mensaje: `La fecha de entrega debe ser al menos ${HORAS_MINIMO_ANTICIPACION} horas después de la hora actual.`,
    };
  }

  return { valido: true };
}

/**
 * Crea un nuevo pedido validando RN01 y RN02
 */
async function crearPedido(datosPedido, usuario) {
  try {
    const {
      cliente_nombre,
      items,
      personalizacion,
      fecha_entrega,
      total,
    } = datosPedido;

    // Validación RN02: anticipación mínima de 48 horas
    const validacionAnticipacion = validarAnticipacionMinima(fecha_entrega);
    if (!validacionAnticipacion.valido) {
      return {
        success: false,
        error: "validacion",
        codigo: "RN02",
        mensaje: validacionAnticipacion.mensaje,
      };
    }

    // Validación RN01: adelanto del 50% obligatorio para estado Confirmado
    const adelantoPagado = Number(datosPedido.adelanto_pagado || 0);
    const adelantoRequerido = calcularAdelanto(total);

    const estadoInicial =
      adelantoPagado >= adelantoRequerido ? "Confirmado" : "Pendiente de pago";

    const pedido = {
      usuario_id: usuario ? usuario.uid : datosPedido.usuario_id,
      cliente_nombre,
      items: Array.isArray(items) ? items : [],
      personalizacion: personalizacion || {},
      fecha_entrega: new Date(fecha_entrega),
      total: Number(total),
      adelanto_pagado: adelantoPagado,
      estado: estadoInicial,
      creado_en: new Date(),
      actualizado_en: new Date(),
    };

    const ref = await db.collection(COLECCION_PEDIDOS).add(pedido);
    const doc = await ref.get();

    return {
      success: true,
      pedido: { id: doc.id, ...doc.data() },
      adelanto_requerido: adelantoRequerido,
      estado_inicial: estadoInicial,
    };
  } catch (error) {
    console.error("[PedidoService] Error creando pedido:", error);
    throw new Error("No se pudo crear el pedido");
  }
}

/**
 * Obtiene pedidos de un usuario
 */
async function listarPedidosPorUsuario(uid) {
  try {
    const snapshot = await db
      .collection(COLECCION_PEDIDOS)
      .where("usuario_id", "==", uid)
      .orderBy("creado_en", "desc")
      .get();

    const pedidos = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return { success: true, pedidos };
  } catch (error) {
    console.error("[PedidoService] Error listando pedidos de usuario:", error);
    throw new Error("No se pudieron obtener los pedidos");
  }
}

/**
 * Obtiene un pedido por ID
 */
async function obtenerPedidoPorId(id) {
  try {
    const doc = await db.collection(COLECCION_PEDIDOS).doc(id).get();
    if (!doc.exists) {
      return { success: false, pedido: null };
    }
    return { success: true, pedido: { id: doc.id, ...doc.data() } };
  } catch (error) {
    console.error("[PedidoService] Error obteniendo pedido:", error);
    throw new Error("No se pudo obtener el pedido");
  }
}

/**
 * Actualiza el estado de un pedido (solo admin)
 */
async function actualizarEstadoPedido(id, nuevoEstado) {
  try {
    const estadosValidos = [
      "Pendiente de pago",
      "Confirmado",
      "En preparación",
      "Listo para entrega",
    ];

    if (!estadosValidos.includes(nuevoEstado)) {
      return {
        success: false,
        error: "validacion",
        mensaje: `Estado inválido. Valores permitidos: ${estadosValidos.join(", ")}`,
      };
    }

    const ref = db.collection(COLECCION_PEDIDOS).doc(id);
    const doc = await ref.get();
    if (!doc.exists) {
      return { success: false, pedido: null };
    }

    await ref.update({
      estado: nuevoEstado,
      actualizado_en: new Date(),
    });

    const updated = await ref.get();
    return { success: true, pedido: { id: updated.id, ...updated.data() } };
  } catch (error) {
    console.error("[PedidoService] Error actualizando estado:", error);
    throw new Error("No se pudo actualizar el estado del pedido");
  }
}

module.exports = {
  crearPedido,
  listarPedidosPorUsuario,
  obtenerPedidoPorId,
  actualizarEstadoPedido,
  calcularAdelanto,
  validarAnticipacionMinima,
};
