/**
 * Middleware de autenticación Firebase
 * Verifica el token JWT enviado en el header Authorization: Bearer <token>
 */
const { auth } = require("../config/firebase");

async function autenticarFirebase(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "No autenticado",
        mensaje: "Se requiere token de Firebase (Authorization: Bearer <token>)",
      });
    }

    const idToken = authHeader.split("Bearer ")[1].trim();

    if (!idToken) {
      return res.status(401).json({
        error: "Token inválido",
        mensaje: "El token de Firebase está vacío o malformado",
      });
    }

    const decodedToken = await auth.verifyIdToken(idToken);

    req.usuario = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      nombre: decodedToken.name || "",
      rol: decodedToken.rol || "cliente",
    };

    next();
  } catch (error) {
    console.error("[AuthMiddleware] Error verificando token:", error.message);
    return res.status(401).json({
      error: "Token inválido o expirado",
      mensaje: "No se pudo verificar el token de Firebase",
    });
  }
}

module.exports = { autenticarFirebase };
