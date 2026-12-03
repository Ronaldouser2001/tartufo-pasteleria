# 🍰 Tartufo - Pastelería Artesanal (Huancayo, Perú)

Proyecto full-stack completo y desacoplado para una pastelería artesanal, siguiendo una arquitectura en dos carpetas raíz (`/frontend` y `/backend`) con **Google Firebase** como BaaS (Firestore, Auth, FCM, Storage).

---

## 📁 Estructura del repositorio

```
DAW/
├── backend/                 # API Node.js + Express (Render)
│   ├── .env.example         # Variables de entorno (copiar a .env)
│   ├── package.json
│   ├── seed.js              # Poblar Firestore (productos e insumos)
│   └── src/
│       ├── config/
│       │   └── firebase.js  # Firebase Admin SDK
│       ├── controllers/     # Controladores por recurso
│       ├── middlewares/     # Auth (Firebase JWT), Admin, Validación, ErrorHandler
│       ├── routes/
│       │   └── v1/          # Rutas de la API v1
│       ├── services/        # Lógica de negocio (RN01-RN04)
│       ├── app.js           # Config Express
│       └── server.js        # Punto de entrada
│
├── frontend/                # React + Vite + Tailwind (Vercel, PWA)
│   ├── .env.example         # Variables de entorno (copiar a .env)
│   ├── package.json
│   ├── vite.config.js       # Con VitePWA (Service Worker offline)
│   ├── tailwind.config.js   # Colores crema/chocolate/dorado
│   ├── vercel.json          # Rutas SPA + headers
│   ├── public/
│   │   ├── manifest.json    # Manifest PWA
│   │   ├── firebase-messaging-sw.js  # Service Worker FCM push
│   │   ├── favicon.svg
│   │   └── icons/           # Iconos PWA (generar con el script o herramienta)
│   └── src/
│       ├── components/      # Navbar, PWAInstallButton, ProductCard, EstadoBadge, PushPermissionPrompt
│       ├── pages/           # Landing, Catalogo, CakePersonalizer, CartCheckout, MisPedidos, AdminPanel
│       ├── services/        # firebase.js (cliente), api.js
│       ├── index.css        # Tailwind + componentes personalizados
│       ├── main.jsx
│       └── App.jsx          # Enrutado + protección de rutas
│
└── README.md
```

---

## 🚀 Stack tecnológico

| Capa | Tecnología |
|------|------------|
| Frontend | React 18 + Vite + Tailwind CSS + React Router + Lucide React + React Hot Toast |
| PWA | `vite-plugin-pwa`, Workbox, `manifest.json`, Service Worker offline, `firebase-messaging-sw.js` |
| Backend | Node.js + Express + `firebase-admin` + `cors` + `helmet` + `morgan` + `express-validator` |
| Base de datos | Google Cloud Firestore |
| Autenticación | Firebase Authentication (JWT) |
| Notificaciones | Firebase Cloud Messaging (FCM) |
| Archivos | Firebase Storage |
| Despliegue Frontend | Vercel (`vercel.json`) |
| Despliegue Backend | Render Dashboard |

---

## 🗄️ Modelo de datos (Cloud Firestore)

### 1. `usuarios`
```js
{ uid, nombre, dni_ruc, telefono, email, rol: "cliente" | "admin", fcm_token }
```

### 2. `productos`
```js
{ id, nombre, categoria, descripcion, precio_base, imagen_url, disponible }
```

### 3. `pedidos`
```js
{ id, usuario_id, cliente_nombre, items, personalizacion: { porciones, sabor_masa, relleno, tematica, dedicatoria, imagen_ref_url }, fecha_entrega, total, adelanto_pagado, estado: "Pendiente de pago" | "Confirmado" | "En preparación" | "Listo para entrega", creado_en }
```

### 4. `insumos`
```js
{ id, nombre, unidad_medida, stock_actual, stock_minimo, ultima_actualizacion }
```

---

## 📋 Reglas de negocio implementadas

| Regla | Descripción | Donde se implementa |
|-------|-------------|---------------------|
| **RN01** | Adelanto obligatorio del 50 % del total para pasar a `"Confirmado"` | Backend `pedidoService` + Frontend validación |
| **RN02** | Fecha de entrega ≥ 48 horas desde ahora | Backend `pedidoService.validarAnticipacionMinima` + Frontend `datetime-local` min |
| **RN03** | Cancelaciones < 24 h sin devolución del adelanto | Aviso en `MisPedidos` y `CartCheckout` |
| **RN04** | `stock_actual <= stock_minimo` → alerta crítica | Backend `insumoService` + Frontend indicador rojo en Admin |

---

## 🔌 Endpoints de la API (`/api/v1`)

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET` | `/health` | Estado del servidor (monitoreo Render) | No |
| `GET` | `/productos` | Lista productos disponibles | No |
| `POST` | `/pedidos` | Crea pedido (valida RN01, RN02) | Sí (Firebase JWT) |
| `GET` | `/pedidos/usuario/:uid` | Historial de pedidos del cliente | Sí |
| `PATCH` | `/pedidos/:id/estado` | Admin: cambia estado + push FCM | Sí + rol admin |
| `GET` | `/inventario/alertas` | Admin: insumos con bajo stock (RN04) | Sí + rol admin |
| `POST` | `/utilidades/consulta-doc` | Consulta DNI/RUC Perú (API externa o simulado) | No |

Todos los endpoints protegidos requieren: `Authorization: Bearer <Firebase ID Token>`.

---

## ⚙️ Instalación local

### Prerrequisitos
- Node.js ≥ 18
- Cuenta de Firebase con proyecto creado
- Clave de cuenta de servicio (Firebase Admin) para el backend

### 1. Clonar / crear el proyecto
```bash
# El proyecto ya está en las carpetas backend/ y frontend/
```

### 2. Backend (Render / local)

```bash
cd backend
cp .env.example .env
# Editar .env con tus credenciales de Firebase y configuración
npm install
npm run dev   # http://localhost:5000
```

**Poblar Firestore (seed):**
```bash
npm run seed
```
Esto inserta productos y insumos iniciales de Tartufo en Firestore.

### 3. Frontend (Vercel / local)

```bash
cd frontend
cp .env.example .env
# Editar .env con tu VITE_API_URL y config de Firebase
npm install
npm run dev   # http://localhost:5173
```

**Build para producción:**
```bash
npm run build
```

---

## ☁️ Despliegue

### Backend en Render Dashboard

1. Crea un **Web Service** en [Render](https://render.com) conectando tu repositorio.
2. **Build command:** `npm install`
3. **Start command:** `npm start`
4. Añade las variables de entorno desde `.env.example` (especialmente `FIREBASE_SERVICE_ACCOUNT_JSON`, `PORT`, `FRONTEND_URL`, `DOC_API_URL`, `DOC_API_TOKEN`).
5. Render asigna automáticamente `PORT`.
6. El endpoint `GET /api/v1/health` está disponible para monitoreo.

### Frontend en Vercel

1. Conecta tu repositorio a [Vercel](https://vercel.com).
2. **Root Directory:** `frontend`
3. **Build Command:** `npm run build`
4. **Output Directory:** `dist`
5. Añade las variables de entorno desde `.env.example` (`VITE_API_URL`, `VITE_FIREBASE_*`, `VITE_FIREBASE_VAPID_KEY`).
6. El `vercel.json` incluido maneja las rutas SPA y el Service Worker (`firebase-messaging-sw.js`).

---

## 📱 PWA

El frontend es una **Aplicación Web Progresiva** completa:
- `manifest.json` con nombre, iconos, colores tema (crema/chocolate/dorado).
- Service Worker generado por `vite-plugin-pwa` con caché offline para el catálogo y productos.
- `firebase-messaging-sw.js` para notificaciones push FCM en segundo plano.
- Botón explícito de instalación (`beforeinstallprompt`).

Para instalar: abre la app en Chrome/Edge móvil o desktop y pulsa **"Instalar App"** o usa "Agregar a la pantalla de inicio".

---

## 🧪 Script seed.js

Ubicado en `backend/seed.js`. Pobla las colecciones `productos` y `insumos` con datos iniciales de Tartufo (tortas, cupcakes, repostería, harina, azúcar, huevos, mantequilla, chocolate, crema, fresas, maracuyá, vainilla, coco).

Incluye insumos con stock bajo para probar **RN04 (alertas críticas)**.

```bash
cd backend
node seed.js
```

---

## 🔐 Variables de entorno clave

### Backend (`.env`)
| Variable | Descripción |
|----------|-------------|
| `PORT` | Puerto del servidor |
| `FRONTEND_URL` | Origen(es) permitido(s) para CORS |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | JSON de la cuenta de servicio Firebase Admin |
| `FIREBASE_PROJECT_ID` | ID del proyecto Firebase |
| `FIREBASE_CLIENT_EMAIL` | Email de la cuenta de servicio |
| `FIREBASE_PRIVATE_KEY` | Clave privada (con `\n`) |
| `FCM_PROJECT_ID` | ID del proyecto para FCM |
| `DOC_API_URL` | URL de la API externa de DNI/RUC (Perú) |
| `DOC_API_TOKEN` | Token de la API externa (fallback simulado si vacío) |
| `NODE_ENV` | `development` / `production` |

### Frontend (`.env`)
| Variable | Descripción |
|----------|-------------|
| `VITE_API_URL` | URL del backend (ej. `https://tartufo-backend.onrender.com/api/v1`) |
| `VITE_FIREBASE_API_KEY` | API Key de Firebase |
| `VITE_FIREBASE_AUTH_DOMAIN` | Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Sender ID |
| `VITE_FIREBASE_APP_ID` | App ID |
| `VITE_FIREBASE_MEASUREMENT_ID` | Measurement ID |
| `VITE_FIREBASE_VAPID_KEY` | VAPID key para FCM push |

---

## ✅ Reglas de negocio - Resumen de implementación

- **RN01:** Al crear un pedido, si `adelanto_pagado >= total * 0.5`, el estado inicial es `"Confirmado"`; si no, `"Pendiente de pago"`. Validado en backend y calculado dinámicamente en el frontend.
- **RN02:** El backend rechaza pedidos con `fecha_entrega` menor a 48 horas desde ahora. El frontend bloquea la selección de fechas en el `<input datetime-local>` con atributo `min`.
- **RN03:** Aviso visual en `MisPedidos` y `CartCheckout`: *"Cancelaciones con menos de 24 horas no tienen devolución del adelanto"*.
- **RN04:** El endpoint `GET /api/v1/inventario/alertas` filtra insumos con `stock_actual <= stock_minimo`. En el panel admin se muestran con indicador rojo y banner de alerta.

---

## 📄 Licencia

Proyecto educativo / demostrativo para pastelería artesanal **Tartufo** (Huancayo, Perú).
