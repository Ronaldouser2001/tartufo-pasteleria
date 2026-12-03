/**
 * App.jsx - Enrutador principal de la aplicación Tartufo
 * Rutas públicas y protegidas, con protección de rol para el panel admin
 */
import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { toast } from "react-hot-toast";
import { onAuthStateChanged } from "@/services/firebase";
import { auth, loginConGoogle } from "@/services/firebase";

import Landing from "@/pages/Landing";
import Catalogo from "@/pages/Catalogo";
import CakePersonalizer from "@/pages/CakePersonalizer";
import CartCheckout from "@/pages/CartCheckout";
import MisPedidos from "@/pages/MisPedidos";
import AdminPanel from "@/pages/AdminPanel";

function requireAuth({ rol }) {
  return ({ children }) => {
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);
    const location = useLocation();

    useEffect(() => {
      const unsub = onAuthStateChanged(auth, (user) => {
        setUsuario(user);
        setCargando(false);
      });
      return () => unsub();
    }, []);

    if (cargando) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-crema-50">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-chocolate-600"></div>
        </div>
      );
    }

    if (!usuario) {
      toast.info("Debes iniciar sesión para acceder a esta sección");
      return <Navigate to="/login" replace state={{ from: location }} />;
    }

    if (rol && usuario.rol !== rol) {
      return <Navigate to="/" replace />;
    }

    return <>{children}</>;
  };
}

const RutaConAuth = requireAuth({});
const RutaAdmin = requireAuth({ rol: "admin" });

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/personalizar" element={<CakePersonalizer />} />
        <Route path="/checkout" element={<CartCheckout />} />
        <Route path="/mis-pedidos" element={<RutaConAuth><MisPedidos /></RutaConAuth>} />
        <Route path="/admin" element={<RutaAdmin><AdminPanel /></RutaAdmin>} />
        <Route path="/login" element={
          <div className="min-h-screen bg-crema-50 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 bg-chocolate-600 rounded-lg flex items-center justify-center text-white font-display font-bold text-2xl mb-4">T</div>
              <h2 className="text-xl font-bold text-chocolate-900 mb-2">Iniciar sesión</h2>
              <p className="text-chocolate-500 text-sm mb-6">Usa tu cuenta de Google para acceder</p>
              <button className="btn-primary" onClick={async () => {
                try {
                  await loginConGoogle();
                  toast.success("Sesión iniciada correctamente");
                } catch (e) {
                  toast.error("Error al iniciar sesión");
                }
              }}>
                Iniciar con Google
              </button>
            </div>
          </div>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
