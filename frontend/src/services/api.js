/**
 * Cliente HTTP para la API del backend (Tartufo)
 * Usa fetch y agrega automáticamente el token de Firebase si existe
 */
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

async function obtenerToken() {
  // En una app real, este token vendría del contexto de auth de Firebase.
  // Aquí lo leemos de localStorage si el usuario lo guardó al iniciar sesión.
  if (typeof window !== "undefined") {
    return localStorage.getItem("tartufo_firebase_token") || "";
  }
  return "";
}

async function request(endpoint, opciones = {}) {
  const token = await obtenerToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...opciones.headers,
  };

  const respuesta = await fetch(`${API_URL}${endpoint}`, {
    ...opciones,
    headers,
  });

  if (!respuesta.ok) {
    const errorTexto = await respuesta.text();
    let mensaje = `Error ${respuesta.status}`;
    try {
      const data = JSON.parse(errorTexto);
      mensaje = data.mensaje || data.error || mensaje;
    } catch (_) {
      mensaje = errorTexto || mensaje;
    }
    throw new Error(mensaje);
  }

  if (respuesta.status === 204) {
    return null;
  }

  return respuesta.json();
}

export const api = {
  get: (endpoint) => request(endpoint, { method: "GET" }),
  post: (endpoint, body) =>
    request(endpoint, { method: "POST", body: JSON.stringify(body) }),
  patch: (endpoint, body) =>
    request(endpoint, { method: "PATCH", body: JSON.stringify(body) }),
  delete: (endpoint) =>
    request(endpoint, { method: "DELETE" }),
};

export default { api };
