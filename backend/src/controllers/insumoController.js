/**
 * Controlador de insumos e inventario
 * Implementa RN04: alertas de stock crítico
 */
const insumoService = require("../services/insumoService");

async function listarInsumos(req, res) {
  try {
    const resultado = await insumoService.listarInsumos();
    res.status(200).json({ success: true, ...resultado });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Error listando insumos",
    });
  }
}

async function obtenerAlertasInventario(req, res) {
  try {
    const resultado = await insumoService.obtenerAlertasInventario();
    res.status(200).json({ success: true, ...resultado });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Error obteniendo alertas de inventario",
    });
  }
}

async function crearInsumo(req, res) {
  try {
    const resultado = await insumoService.crearInsumo(req.body);
    res.status(201).json({ success: true, insumo: resultado.insumo });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Error creando insumo",
    });
  }
}

async function actualizarInsumo(req, res) {
  try {
    const { id } = req.params;
    const resultado = await insumoService.actualizarInsumo(id, req.body);

    if (!resultado.success || !resultado.insumo) {
      return res.status(404).json({
        success: false,
        error: "Insumo no encontrado",
      });
    }

    res.status(200).json({ success: true, insumo: resultado.insumo });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Error actualizando insumo",
    });
  }
}

async function eliminarInsumo(req, res) {
  try {
    const { id } = req.params;
    const resultado = await insumoService.eliminarInsumo(id);

    if (!resultado.success) {
      return res.status(404).json({
        success: false,
        error: "Insumo no encontrado",
      });
    }

    res.status(200).json({ success: true, mensaje: "Insumo eliminado" });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Error eliminando insumo",
    });
  }
}

module.exports = {
  listarInsumos,
  obtenerAlertasInventario,
  crearInsumo,
  actualizarInsumo,
  eliminarInsumo,
};
