/**
 * Configuración de la aplicación Express
 * Arquitectura por capas: routes -> controllers -> services -> Firebase
 */
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const v1Routes = require("./routes/v1");
const { errorHandler } = require("./middlewares/errorHandler");

function crearApp() {
  const app = express();

  // ===========================================================================
  // Middlewares de seguridad y parsing
  // ===========================================================================
  app.use(helmet());
  app.use(morgan("dev"));

  // CORS configurable mediante variable de entorno FRONTEND_URL
  const origenesPermitidos = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(",").map((u) => u.trim())
    : ["http://localhost:5173", "http://localhost:3000"];

  app.use(
    cors({
      origin: function (origen, callback) {
        // Permitir peticiones sin origen (mobile apps, curl, etc.)
        if (!origen) return callback(null, true);
        if (origenesPermitidos.includes(origen)) {
          return callback(null, true);
        }
        return callback(
          new Error(`No permitido por CORS: ${origen}`),
          false
        );
      },
      credentials: true,
      methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: [
        "Content-Type",
        "Authorization",
        "X-Requested-With",
      ],
    })
  );

  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));

  // ===========================================================================
  // Rutas de la API
  // ===========================================================================
  app.use("/api/v1", v1Routes);

  // Ruta raíz
  app.get("/", (req, res) => {
    res.json({
      servicio: "tartufo-backend",
      version: "1.0.0",
      descripcion: "API Pastelería Artesanal Tartufo - Huancayo, Perú",
      endpoints: {
        salud: "GET /api/v1/health",
        productos: "GET /api/v1/productos",
        pedidos: "POST /api/v1/pedidos",
        pedidosUsuario: "GET /api/v1/pedidos/usuario/:uid",
        cambiarEstado: "PATCH /api/v1/pedidos/:id/estado (admin)",
        alertasInventario: "GET /api/v1/inventario/alertas (admin)",
        consultaDoc: "POST /api/v1/utilidades/consulta-doc",
      },
    });
  });

  // ===========================================================================
  // Manejador de errores global (debe ir al final)
  // ===========================================================================
  app.use(errorHandler);

  return app;
}

module.exports = { crearApp };
