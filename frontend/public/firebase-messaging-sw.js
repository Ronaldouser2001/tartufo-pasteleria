/**
 * firebase-messaging-sw.js
 * Service Worker de Firebase Cloud Messaging (FCM) para notificaciones push.
 * Este archivo debe estar en la raíz pública (/firebase-messaging-sw.js) para que
 * el SDK de Firebase pueda usarlo sin problemas de alcance (scope).
 *
 * Despliegue: copiar este archivo a frontend/public/firebase-messaging-sw.js
 */

importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js");

const firebaseConfig = {
  apiKey: "AIzaSyCW_y04_kaRWNuVrKeZsqmFazxpVNDm4vw",
  authDomain: "tartufo-b4667.firebaseapp.com",
  projectId: "tartufo-b4667",
  storageBucket: "tartufo-b4667.firebasestorage.app",
  messagingSenderId: "559633070950",
  appId: "1:559633070950:web:0310415ad30970438366a7",
};

// Inicializar Firebase en el Service Worker
firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

// Manejar mensajes en segundo plano (app cerrada o en otra pestaña)
messaging.onBackgroundMessage((payload) => {
  console.log("[firebase-messaging-sw.js] Mensaje recibido en segundo plano:", payload);

  const { notification = {}, data = {} } = payload;

  const titulo = notification.title || "Tartufo - Pastelería Artesanal";
  const cuerpo = notification.body || "Tienes una actualización en tu pedido.";
  const icono = notification.imageUrl || "/icons/icon-192x192.png";

  const opcionesNotificacion = {
    body: cuerpo,
    icon: icono,
    badge: "/icons/icon-72x72.png",
    tag: data.pedido_id || "pedido-tartufo",
    renotify: true,
    requireInteraction: true,
    data: {
      url: "/pedidos",
      tipo: data.tipo || "estado_pedido",
      pedido_id: data.pedido_id || "",
      estado: data.estado || "",
    },
    actions: [
      {
        action: "ver-pedido",
        title: "Ver pedido",
        icon: "/icons/icon-72x72.png",
      },
      {
        action: "cerrar",
        title: "Cerrar",
      },
    ],
  };

  self.registration.showNotification(titulo, opcionesNotificacion);
});

// Manejar clics en las notificaciones
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const { url = "/pedidos", tipo, pedido_id, estado } = event.notification.data || {};

  if (event.action === "cerrar") {
    return;
  }

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientes) => {
      // Si ya hay una pestaña abierta, enfocarla
      for (const cliente of clientes) {
        if (cliente.url.includes(self.location.origin)) {
          cliente.focus();
          cliente.postMessage({ tipo, pedido_id, estado });
          return;
        }
      }
      // Si no hay pestaña abierta, abrir una nueva
      return clients.openWindow(url);
    })
  );
});
