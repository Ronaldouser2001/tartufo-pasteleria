/**
 * Manejador global de errores
 * Captura errores no controlados y devuelve respuesta JSON consistente
 */
function errorHandler(err, req, res, next) {
  console.error("[ErrorHandler]", err.stack || err.message);

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    error: err.name || "Error interno del servidor",
    mensaje: err.message || "Ocurrió un error inesperado",
    ...(process.env.NODE_ENV === "development" && { pila: err.stack }),
  });
}

module.exports = { errorHandler };
