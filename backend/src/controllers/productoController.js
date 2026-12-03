/**
 * Controlador de productos
 */
const productoService = require("../services/productoService");

async function listarProductos(req, res) {
  try {
    const filtros = {};
    if (req.query.categoria) filtros.categoria = req.query.categoria;
    if (req.query.disponible !== undefined)
      filtros.disponible = req.query.disponible === "true";

    const resultado = await productoService.listarProductos(filtros);
    res.status(200).json({ success: true, ...resultado });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Error listando productos",
    });
  }
}

async function obtenerProducto(req, res) {
  try {
    const { id } = req.params;
    const resultado = await productoService.obtenerProductoPorId(id);

    if (!resultado.success || !resultado.producto) {
      return res.status(404).json({
        success: false,
        error: "Producto no encontrado",
      });
    }

    res.status(200).json({ success: true, producto: resultado.producto });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Error obteniendo producto",
    });
  }
}

async function crearProducto(req, res) {
  try {
    const resultado = await productoService.crearProducto(req.body);
    res.status(201).json({ success: true, producto: resultado.producto });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Error creando producto",
    });
  }
}

async function actualizarProducto(req, res) {
  try {
    const { id } = req.params;
    const resultado = await productoService.actualizarProducto(id, req.body);

    if (!resultado.success || !resultado.producto) {
      return res.status(404).json({
        success: false,
        error: "Producto no encontrado",
      });
    }

    res.status(200).json({ success: true, producto: resultado.producto });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Error actualizando producto",
    });
  }
}

async function eliminarProducto(req, res) {
  try {
    const { id } = req.params;
    const resultado = await productoService.eliminarProducto(id);

    if (!resultado.success) {
      return res.status(404).json({
        success: false,
        error: "Producto no encontrado",
      });
    }

    res.status(200).json({ success: true, mensaje: "Producto eliminado" });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Error eliminando producto",
    });
  }
}

module.exports = {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
};
