/**
 * Configuración del SDK cliente de Firebase
 * Usado en el frontend para Authentication, Firestore, Cloud Messaging y Storage
 */
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  doc,
  setDoc,
  deleteDoc,
  updateDoc,
  getDoc,
} from "firebase/firestore";
import {
  getMessaging,
  getToken,
  onMessage,
} from "firebase/messaging";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Servicios
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Mensajería FCM (solo en contexto de navegador con soporte)
let messaging = null;
if (typeof window !== "undefined" && "serviceWorker" in navigator) {
  try {
    messaging = getMessaging(app);
  } catch (e) {
    console.warn("[Firebase] No se pudo inicializar Messaging:", e.message);
  }
}
export { messaging };

// Proveedor de Google para autenticación
export const googleProvider = new GoogleAuthProvider();

/**
 * Iniciar sesión con Google (pop-up)
 */
export async function loginConGoogle() {
  const resultado = await signInWithPopup(auth, googleProvider);
  return resultado.user;
}

/**
 * Cerrar sesión
 */
export async function logout() {
  return signOut(auth);
}

/**
 * Obtener token FCM y guardar en el perfil de usuario de Firestore
 */
export async function solicitarPermisoNotificaciones(uid) {
  if (!messaging) {
    throw new Error("Firebase Messaging no está disponible");
  }

  const permiso = await Notification.requestPermission();
  if (permiso !== "granted") {
    throw new Error("Permiso de notificaciones denegado");
  }

  const token = await getToken(messaging, {
    vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
  });

  // Guardar token en el documento del usuario
  const usuarioRef = doc(db, "usuarios", uid);
  await updateDoc(usuarioRef, { fcm_token: token });

  return token;
}

/**
 * Escuchar mensajes FCM mientras la app está en primer plano
 */
export function onMensajeFCM(callback) {
  if (!messaging) return () => {};
  return onMessage(messaging, callback);
}

/**
 * Subir una imagen de referencia a Firebase Storage
 * Retorna la URL pública de descarga
 */
export async function subirImagenReferencia(archivo, carpeta = "referencias") {
  const nombreArchivo = `${carpeta}/${Date.now()}_${archivo.name}`;
  const storageRef = ref(storage, nombreArchivo);
  await uploadBytes(storageRef, archivo);
  const url = await getDownloadURL(storageRef);
  return url;
}

export {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  doc,
  updateDoc,
  setDoc,
  deleteDoc,
  getDoc,
  onAuthStateChanged,
  signOut,
};

export default app;
