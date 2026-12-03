/**
 * Punto de entrada del servidor
 * Inicializa Firebase Admin y arranca Express
 */
require("dotenv").config();

const { crearApp } = require("./app");
const { inicializarFirebase } = require("./config/firebase");

const PORT = process.env.PORT || 5000;

function iniciarServidor() {
  try {
    // Inicializar Firebase Admin SDK
    inicializarFirebase();

    const app = crearApp();

    const server = app.listen(PORT, () => {
      console.log(`=======================================`);
      console.log(`  TARTUFO BACKEND`);
      console.log(`  Pastelería Artesanal - Huancayo, Perú`);
      console.log(`=======================================`);
      console.log(`  Entorno:    ${process.env.NODE_ENV || "development"}`);
      console.log(`  Puerto:     ${PORT}`);
      console.log(`  URL:        http://localhost:${PORT}`);
      console.log(`  Salud:      http://localhost:${PORT}/api/v1/health`);
      console.log(`=======================================`);
    });

    process.on("unhandledRejection", (razon) => {
      console.error("[UnhandledRejection]", razon);
    });

    process.on("uncaughtException", (error) => {
      console.error("[UncaughtException]", error);
      process.exit(1);
    });

    return server;
  } catch (error) {
    console.error("[Server] Error iniciando servidor:", error.message);
    process.exit(1);
  }
}

const server = iniciarServidor();

module.exports = { server };
