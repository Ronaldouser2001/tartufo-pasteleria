/**
 * Mis Pedidos - Vista en tiempo real con onSnapshot de Firestore
 * Línea de tiempo visual del estado del pedido + permiso FCM
 */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock,
  CheckCircle2,
  Package,
  Truck,
  Bell,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { toast } from "react-hot-toast";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
} from "@/services/firebase";
import { db, auth, onAuthStateChanged, signOut } from "@/services/firebase";
import PushPermissionPrompt from "@/components/PushPermissionPrompt";
import EstadoBadge from "@/components/EstadoBadge";

const ESTADOS_LINEA = [
  { key: "Pendiente de pago", label: "Pendiente de pago", icon: Clock, color: "text-yellow-600" },
  { key: "Confirmado", label: "Confirmado", icon: CheckCircle2, color: "text-green-600" },
  { key: "En preparación", label: "En preparación", icon: Package, color: "text-blue-600" },
  { key: "Listo para entrega", label: "Listo para entrega", icon: Truck, color: "text-purple-600" },
];

export default function MisPedidos() {
  const navigate = useNavigate();
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUsuario({ uid: user.uid, nombre: user.displayName || user.email });
        escucharPedidos(user.uid);
      } else {
        setCargando(false);
        toast.info("Inicia sesión para ver tus pedidos");
      }
    });
    return () => unsubAuth();
  }, []);

  const escucharPedidos = (uid) => {
    setCargando(true);
    const q = query(
      collection(db, "pedidos"),
      where("usuario_id", "==", uid),
      orderBy("creado_en", "desc")
    );

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const lista = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPedidos(lista);
        setCargando(false);
      },
      (error) => {
        console.error("[MisPedidos] Error en tiempo real:", error);
        setCargando(false);
        toast.error("Error conectando con los pedidos en tiempo real");
      }
    );
    return () => unsub();
  };

  const obtenerPasoActual = (estado) =>
    ESTADOS_LINEA.findIndex((e) => e.key === estado);

  if (cargando) {
    return (
      <div className="min-h-screen bg-crema-50 flex items-center justify-center">
        <Loader2 size={32} className="text-chocolate-600 animate-spin" />
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="min-h-screen bg-crema-50 flex flex-col items-center justify-center py-20">
        <div className="w-20 h-20 bg-chocolate-100 rounded-full flex items-center justify-center mb-6 text-chocolate-400">
          <Bell size={28} />
        </div>
        <h3 className="text-lg font-medium text-chocolate-900 mb-2">Inicia sesión</h3>
        <p className="text-chocolate-500 text-sm mb-8">
          Necesitas iniciar sesión para ver tus pedidos y activar notificaciones.
        </p>
        <button
          onClick={() => navigate("/login")}
          className="btn-primary"
        >
          Iniciar sesión
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-crema-50">
      <PushPermissionPrompt uid={usuario.uid} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display font-bold text-3xl text-chocolate-900">Mis pedidos</h1>
            <p className="text-chocolate-500 text-sm">
              Estado en tiempo real de tus encargos en Tartufo
            </p>
          </div>
        </div>

        {/* Aviso de cancelación RN03 */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8 flex items-start gap-3">
          <AlertCircle size={20} className="text-amber-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-800">
              Cancelaciones con menos de 24 horas
            </p>
            <p className="text-xs text-amber-700 mt-1">
              Las cancelaciones realizadas con menos de 24 horas de anticipación no tienen devolución del adelanto pagado (RN03).
            </p>
          </div>
        </div>

        {pedidos.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-chocolate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-chocolate-400">
              <Package size={24} />
            </div>
            <h3 className="text-lg font-medium text-chocolate-900 mb-2">No tienes pedidos aún</h3>
            <p className="text-chocolate-500 text-sm">Encarga tu primera torta personalizada en nuestro catálogo.</p>
            <button
              onClick={() => navigate("/catalogo")}
              className="mt-4 btn-primary"
            >
              Encargar ahora
            </button>
          </div>
        )}

        <div className="space-y-6">
          {pedidos.map((pedido) => {
            const pasoActual = obtenerPasoActual(pedido.estado);
            const adelantoPct =
              pedido.total > 0
                ? Math.round((pedido.adelanto_pagado / pedido.total) * 100)
                : 0;

            return (
              <div
                key={pedido.id}
                className="bg-white rounded-2xl shadow-card border border-chocolate-100 overflow-hidden"
              >
                {/* Encabezado del pedido */}
                <div className="p-5 border-b border-chocolate-100 flex justify-between items-start">
                  <div>
                    <h3 className="font-display font-bold text-lg text-chocolate-900">
                      Pedido #{pedido.id.slice(0, 8).toUpperCase()}
                    </h3>
                    <p className="text-xs text-chocolate-500 mt-1">
                      {new Date(pedido.creado_en).toLocaleString("es-PE")}
                    </p>
                  </div>
                  <EstadoBadge estado={pedido.estado} />
                </div>

                {/* Línea de tiempo */}
                <div className="p-5 border-b border-chocolate-100">
                  <div className="relative">
                    <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-chocolate-200" />
                    {ESTADOS_LINEA.map((estado, i) => {
                      const completado = i <= pasoActual;
                      return (
                        <div
                          key={estado.key}
                          className="flex items-center gap-3 mb-6 relative z-10"
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border-2 ${
                            completado
                              ? "bg-chocolate-600 border-chocolate-600 text-white"
                              : "bg-white border-chocolate-200 text-chocolate-400"
                          }`}>
                            {completado ? (
                              <estado.icon size={14} />
                            ) : (
                              <estado.icon size={14} />
                            )}
                          </div>
                          <div>
                            <p className={`text-sm font-medium ${completado ? "text-chocolate-900" : "text-chocolate-400"}`}>
                              {estado.label}
                            </p>
                            {i === pasoActual && (
                              <p className="text-xs text-chocolate-500">Estado actual</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Detalles */}
                <div className="p-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-chocolate-500">Total</span>
                      <span className="font-medium text-chocolate-900">
                        S/ {pedido.total.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 justify-end">
                      <span className="text-chocolate-500">Adelanto</span>
                      <span className="font-medium text-chocolate-900">
                        S/ {pedido.adelanto_pagado.toFixed(2)} ({adelantoPct}%)
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-chocolate-100">
                    <p className="text-xs text-chocolate-400 uppercase tracking-wider mb-2">
                      Detalles del pedido
                    </p>
                    <p className="text-sm text-chocolate-600">
                      {pedido.items?.[0]?.personalizacion?.tematica ||
                        pedido.items?.[0]?.nombre ||
                        "Torta personalizada"}
                    </p>
                    {pedido.items?.[0]?.personalizacion?.dedicatoria && (
                      <p className="text-sm text-chocolate-600 mt-1 italic">
                        "{pedido.items[0].personalizacion.dedicatoria}"
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
