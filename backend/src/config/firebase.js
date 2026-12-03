/**
 * Configuración de Firebase Admin SDK
 * Soporta inicialización mediante JSON completo de cuenta de servicio
 * o campos individuales definidos en variables de entorno.
 */
const admin = require("firebase-admin");

let app;

function inicializarFirebase() {
  if (admin.apps.length > 0) {
    return admin.app();
  }

  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (serviceAccountJson) {
    try {
      const serviceAccount = JSON.parse(serviceAccountJson);
      app = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: serviceAccount.project_id,
      });
      console.log("[Firebase Admin] Inicializado con FIREBASE_SERVICE_ACCOUNT_JSON");
      return app;
    } catch (error) {
      console.error("[Firebase Admin] Error parseando FIREBASE_SERVICE_ACCOUNT_JSON:", error.message);
      throw error;
    }
  }

  // Fallback: campos individuales
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY
    ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
    : undefined;

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "[Firebase Admin] Faltan credenciales de Firebase. Define FIREBASE_SERVICE_ACCOUNT_JSON o FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY en .env"
    );
  }

  app = admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey,
    }),
    projectId,
  });
  console.log("[Firebase Admin] Inicializado con campos individuales");
  return app;
}

const appInstance = inicializarFirebase();
const db = admin.firestore();
const auth = admin.auth();
const messaging = admin.messaging();
const storage = admin.storage();

module.exports = {
  admin,
  app: appInstance,
  db,
  auth,
  messaging,
  storage,
  inicializarFirebase,
};
