/**
 * Controlador de utilidades
 * Consulta de documentos DNI/RUC Perú con fallback simulado
 */
const docService = require("../services/docService");

async function consultaDoc(req, res) {
  try {
    const { numero } = req.body;

    if (!numero) {
      return res.status(400).json({
        success: false,
        error: "Campo requerido",
        mensaje: "Se debe proporcionar el campo 'numero' (DNI o RUC)",
      });
    }

    const resultado = await docService.consultarDocumento(numero);

    if (!resultado.success) {
      return res.status(400).json({
        success: false,
        error: resultado.error,
        mensaje: resultado.mensaje,
      });
    }

    res.status(200).json({
      success: true,
      ...resultado,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Error consultando documento",
    });
  }
}

module.exports = {
  consultaDoc,
};
