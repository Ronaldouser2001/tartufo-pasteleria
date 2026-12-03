/**
 * PWAInstallButton - Botón explícito para instalar la PWA (beforeinstallprompt)
 */
import { useEffect, useState } from "react";
import { Download } from "lucide-react";

export default function PWAInstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [instalado, setInstalado] = useState(false);
  const [soportado, setSoportado] = useState(false);

  useEffect(() => {
    // Detectar si ya está instalado (standalone)
    if (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true
    ) {
      setInstalado(true);
      return;
    }

    const manejarPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setSoportado(true);
    };

    window.addEventListener("beforeinstallprompt", manejarPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", manejarPrompt);
    };
  }, []);

  const instalarPWA = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === "accepted") {
      setInstalado(true);
      setDeferredPrompt(null);
    } else {
      toast.error("Instalación cancelada por el usuario");
    }
  };

  if (instalado || !soportado) return null;

  return (
    <button
      onClick={instalarPWA}
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-2.5 bg-chocolate-600 text-white text-sm font-medium rounded-full shadow-lg hover:bg-chocolate-700 transition-all transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-chocolate-600 focus:ring-offset-2"
      aria-label="Instalar aplicacion Tartufo"
    >
      <Download size={16} strokeWidth={2} />
      Instalar App
    </button>
  );
}
