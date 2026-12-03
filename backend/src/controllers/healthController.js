/**
 * Controlador de salud del servidor
 * Endpoint para monitoreo en Render
 */
function health(req, res) {
  res.status(200).json({
    status: "ok",
    servicio: "tartufo-backend",
    timestamp: new Date().toISOString(),
    entorno: process.env.NODE_ENV || "development",
  });
}

module.exports = { health };
