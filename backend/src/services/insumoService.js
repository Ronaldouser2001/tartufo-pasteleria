/**
 * Servicio de insumos
 * Implementa RN04: alerta crítica cuando stock_actual <= stock_minimo
 */
const { db } = require("../config/firebase");

const COLECCION_INSUMOS = "insumos";

/**
 * Obtiene todos los insumos
 */
async function listarInsumos() {
  try {
    const snapshot = await db.collection(COLECCION_INSUMOS).get();

    const insumos = snapshot.docs.map((doc) => {
      const data = doc.data();
      const alerta = data.stock_actual <= data.stock_minimo;
      return {
        id: doc.id,
        ...data,
        alerta_critica: alerta,
      };
    });

    return { success: true, insumos };
  } catch (error) {
    console.error("[InsumoService] Error listando insumos:", error);
    throw new Error("No se pudieron obtener los insumos");
  }
}

/**
 * Obtiene solo insumos con alerta crítica (RN04)
 */
async function obtenerAlertasInventario() {
  try {
    // Firestore no permite consultas con <= directo sin índice compuesto en algunos casos,
    // por lo que obtenemos todos y filtramos en memoria para simplicidad y portabilidad.
    const snapshot = await db.collection(COLECCION_INSUMOS).get();

    const alertas = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        const alerta = data.stock_actual <= data.stock_minimo;
        return alerta
          ? {
              id: doc.id,
              ...data,
              alerta_critica: true,
              diferencia: data.stock_minimo - data.stock_actual,
            }
          : null;
      })
      .filter(Boolean);

    return { success: true, alertas, total: alertas.length };
  } catch (error) {
    console.error("[InsumoService] Error obteniendo alertas de inventario:", error);
    throw new Error("No se pudieron obtener las alertas de inventario");
  }
}

/**
 * Crea un nuevo insumo
 */
async function crearInsumo(datos) {
  try {
    const insumo = {
      nombre: datos.nombre,
      unidad_medida: datos.unidad_medida,
      stock_actual: Number(datos.stock_actual),
      stock_minimo: Number(datos.stock_minimo),
      ultima_actualizacion: new Date(),
      alerta_critica: Number(datos.stock_actual) <= Number(datos.stock_minimo),
    };

    const ref = await db.collection(COLECCION_INSUMOS).add(insumo);
    const doc = await ref.get();

    return {
      success: true,
      insumo: { id: doc.id, ...doc.data() },
    };
  } catch (error) {
    console.error("[InsumoService] Error creando insumo:", error);
    throw new Error("No se pudo crear el insumo");
  }
}

/**
 * Actualiza un insumo existente
 */
async function actualizarInsumo(id, datos) {
  try {
    const ref = db.collection(COLECCION_INSUMOS).doc(id);
    const doc = await ref.get();
    if (!doc.exists) {
      return { success: false, insumo: null };
    }

    const actualizacion = {
      ...datos,
      stock_actual: datos.stock_actual ? Number(datos.stock_actual) : undefined,
      stock_minimo: datos.stock_minimo ? Number(datos.stock_minimo) : undefined,
      ultima_actualizacion: new Date(),
    };

    // Calcular alerta crítica si se actualizó stock
    if (
      actualizacion.stock_actual !== undefined ||
      actualizacion.stock_minimo !== undefined
    ) {
      const stockActual =
        actualizacion.stock_actual !== undefined
          ? actualizacion.stock_actual
          : doc.data().stock_actual;
      const stockMinimo =
        actualizacion.stock_minimo !== undefined
          ? actualizacion.stock_minimo
          : doc.data().stock_minimo;
      actualizacion.alerta_critica = stockActual <= stockMinimo;
    }

    Object.keys(actualizacion).forEach(
      (key) => actualizacion[key] === undefined && delete actualizacion[key]
    );

    await ref.update(actualizacion);
    const updated = await ref.get();

    return {
      success: true,
      insumo: { id: updated.id, ...updated.data() },
    };
  } catch (error) {
    console.error("[InsumoService] Error actualizando insumo:", error);
    throw new Error("No se pudo actualizar el insumo");
  }
}

/**
 * Elimina un insumo
 */
async function eliminarInsumo(id) {
  try {
    const ref = db.collection(COLECCION_INSUMOS).doc(id);
    const doc = await ref.get();
    if (!doc.exists) {
      return { success: false };
    }
    await ref.delete();
    return { success: true };
  } catch (error) {
    console.error("[InsumoService] Error eliminando insumo:", error);
    throw new Error("No se pudo eliminar el insumo");
  }
}

module.exports = {
  listarInsumos,
  obtenerAlertasInventario,
  crearInsumo,
  actualizarInsumo,
  eliminarInsumo,
};
