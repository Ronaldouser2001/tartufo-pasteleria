/**
 * Middleware de autorización por rol
 * Solo permite acceso a usuarios con rol "admin"
 */
function esAdmin(req, res, next) {
  try {
    if (!req.usuario) {
      return res.status(401).json({
        error: "No autenticado",
        mensaje: "Se requiere autenticación previa",
      });
    }

    if (req.usuario.rol !== "admin") {
      return res.status(403).json({
        error: "Acceso denegado",
        mensaje: "Solo usuarios con rol administrador pueden realizar esta acción",
      });
    }

    next();
  } catch (error) {
    console.error("[AdminMiddleware]", error.message);
    return res.status(500).json({
      error: "Error interno",
      mensaje: "Error al validar rol de administrador",
    });
  }
}

module.exports = { esAdmin };
