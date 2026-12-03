/**
 * Servicio de productos
 * Operaciones CRUD y consulta sobre la colección `productos` de Firestore
 */
const { db } = require("../config/firebase");

const COLECCION_PRODUCTOS = "productos";

/**
 * Obtiene todos los productos disponibles
 */
async function listarProductos(filtros = {}) {
  try {
    let query = db.collection(COLECCION_PRODUCTOS);

    if (filtros.categoria) {
      query = query.where("categoria", "==", filtros.categoria);
    }
    if (filtros.disponible !== undefined) {
      query = query.where("disponible", "==", filtros.disponible === true);
    }

    const snapshot = await query.get();

    const productos = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return { success: true, productos };
  } catch (error) {
    console.error("[ProductoService] Error listando productos:", error);
    throw new Error("No se pudieron obtener los productos");
  }
}

/**
 * Obtiene un producto por su ID
 */
async function obtenerProductoPorId(id) {
  try {
    const doc = await db.collection(COLECCION_PRODUCTOS).doc(id).get();
    if (!doc.exists) {
      return { success: false, producto: null };
    }
    return { success: true, producto: { id: doc.id, ...doc.data() } };
  } catch (error) {
    console.error("[ProductoService] Error obteniendo producto:", error);
    throw new Error("No se pudo obtener el producto");
  }
}

/**
 * Crea un nuevo producto
 */
async function crearProducto(datos) {
  try {
    const producto = {
      nombre: datos.nombre,
      categoria: datos.categoria,
      descripcion: datos.descripcion,
      precio_base: Number(datos.precio_base),
      imagen_url: datos.imagen_url || "",
      disponible: datos.disponible !== false,
      creado_en: new Date(),
      actualizado_en: new Date(),
    };

    const ref = await db.collection(COLECCION_PRODUCTOS).add(producto);
    const doc = await ref.get();

    return { success: true, producto: { id: doc.id, ...doc.data() } };
  } catch (error) {
    console.error("[ProductoService] Error creando producto:", error);
    throw new Error("No se pudo crear el producto");
  }
}

/**
 * Actualiza un producto existente
 */
async function actualizarProducto(id, datos) {
  try {
    const ref = db.collection(COLECCION_PRODUCTOS).doc(id);
    const doc = await ref.get();
    if (!doc.exists) {
      return { success: false, producto: null };
    }

    const actualizacion = {
      ...datos,
      precio_base: datos.precio_base ? Number(datos.precio_base) : undefined,
      actualizado_en: new Date(),
    };

    // Eliminar campos undefined
    Object.keys(actualizacion).forEach(
      (key) => actualizacion[key] === undefined && delete actualizacion[key]
    );

    await ref.update(actualizacion);
    const updated = await ref.get();

    return { success: true, producto: { id: updated.id, ...updated.data() } };
  } catch (error) {
    console.error("[ProductoService] Error actualizando producto:", error);
    throw new Error("No se pudo actualizar el producto");
  }
}

/**
 * Elimina un producto
 */
async function eliminarProducto(id) {
  try {
    const ref = db.collection(COLECCION_PRODUCTOS).doc(id);
    const doc = await ref.get();
    if (!doc.exists) {
      return { success: false };
    }
    await ref.delete();
    return { success: true };
  } catch (error) {
    console.error("[ProductoService] Error eliminando producto:", error);
    throw new Error("No se pudo eliminar el producto");
  }
}

module.exports = {
  listarProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
};
