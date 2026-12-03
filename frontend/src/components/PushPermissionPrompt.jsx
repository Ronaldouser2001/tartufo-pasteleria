/**
 * PushPermissionPrompt - Solicita permiso para notificaciones push FCM
 */
import { useEffect, useState } from "react";
import { Bell, BellOff, CheckCircle2, X } from "lucide-react";
import { toast } from "react-hot-toast";
import { solicitarPermisoNotificaciones } from "@/services/firebase";

export default function PushPermissionPrompt({ uid }) {
  const [solicitando, setSolicitando] = useState(false);
  const [concedido, setConcedido] = useState(null);

  useEffect(() => {
    // Detectar si ya hay permiso
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "granted") setConcedido(true);
      else if (Notification.permission === "denied") setConcedido(false);
    }
  }, []);

  const activarNotificaciones = async () => {
    if (!uid) {
      toast.error("Debes iniciar sesión para activar notificaciones");
      return;
    }
    setSolicitando(true);
    try {
      const token = await solicitarPermisoNotificaciones(uid);
      setConcedido(true);
      toast.success("Notificaciones activadas. Te avisaremos cuando cambie el estado de tu pedido.");
      console.log("[FCM] Token obtenido:", token);
    } catch (error) {
      setConcedido(false);
      toast.error(error.message || "No se pudieron activar las notificaciones");
    } finally {
      setSolicitando(false);
    }
  };

  if (concedido === true) return null;

  const permisoBloqueado =
    typeof window !== "undefined" && Notification.permission === "denied";

  if (permisoBloqueado) {
    return (
      <div className="fixed bottom-4 left-4 z-50 bg-chocolate-900 text-white rounded-xl p-4 shadow-xl max-w-sm animate-in slide-in-from-bottom-4 duration-300">
        <div className="flex items-start gap-3">
          <BellOff size={20} className="text-dorado-400 mt-0.5" />
          <div>
            <p className="text-sm font-semibold">Notificaciones bloqueadas</p>
            <p className="text-xs text-chocolate-300 mt-1">
              Habilita las notificaciones de Tartufo en la configuración de tu navegador para recibir alertas de tu pedido.
            </p>
          </div>
        </div>
        <button
          onClick={() => setConcedido(true)}
          className="mt-3 text-xs text-dorado-400 underline hover:text-white"
        >
          Cerrar
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={activarNotificaciones}
      disabled={solicitando}
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-2.5 bg-gold-500 text-white text-sm font-medium rounded-full shadow-lg hover:bg-gold-600 transition-all transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:ring-offset-2 animate-pulse"
      aria-label="Activar notificaciones push"
    >
      {solicitando ? (
        <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      ) : (
        <Bell size={16} />
      )}
      {solicitando ? "Activando..." : "Activar notificaciones"}
    </button>
  );
}
