/**
 * Navbar - Navegación principal con tonos crema/chocolate/dorado
 */
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  ShoppingCart,
  User,
  Home,
  Cake,
  ShieldAlert,
  Bell,
} from "lucide-react";
import { toast } from "react-hot-toast";

export default function Navbar() {
  const [abierto, setAbierto] = useState(false);
  const location = useLocation();

  const rutaActiva = (path) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-chocolate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2"
            onClick={() => setAbierto(false)}
          >
            <div className="w-8 h-8 bg-chocolate-600 rounded-lg flex items-center justify-center text-white font-display font-bold text-lg">
              T
            </div>
            <span className="font-display font-bold text-xl text-chocolate-900 tracking-tight">
              Tartufo
            </span>
          </Link>

          {/* Enlaces de escritorio */}
          <div className="hidden md:flex items-center gap-6">
            <navLink
              to="/"
              active={rutaActiva("/")}
              label="Inicio"
              icon={Home}
            />
            <navLink
              to="/catalogo"
              active={rutaActiva("/catalogo")}
              label="Catálogo"
              icon={Cake}
            />
            <navLink
              to="/personalizar"
              active={rutaActiva("/personalizar")}
              label="Personalizar Torta"
              icon={ShieldAlert}
            />
            <a
              href="/admin"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-chocolate-600 hover:text-chocolate-800 transition-colors"
              onClick={() => setAbierto(false)}
            >
              Panel Admin
            </a>
          </div>

          {/* Acciones móviles */}
          <div className="flex items-center gap-3">
            <button
              className="p-2 text-chocolate-600 hover:text-chocolate-800"
              onClick={() => setAbierto((v) => !v)}
            >
              {abierto ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Menú móvil */}
      {abierto && (
        <div className="md:hidden border-t border-chocolate-100 bg-white">
          <div className="px-4 py-4 space-y-3">
            <navLinkMobile to="/" active={rutaActiva("/")} label="Inicio" icon={Home} />
            <navLinkMobile to="/catalogo" active={rutaActiva("/catalogo")} label="Catálogo" icon={Cake} />
            <navLinkMobile to="/personalizar" active={rutaActiva("/personalizar")} label="Personalizar Torta" icon={ShieldAlert} />
            <div className="pt-4 border-t border-chocolate-100">
              <a
                href="/admin"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-chocolate-600 hover:bg-chocolate-50 rounded-lg transition-colors"
              >
                <User size={18} />
                Panel Admin
              </a>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

function navLink({ to, active, label, icon: Icon }) {
  return (
    <Link
      to={to}
      onClick={() => {}}
      className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
        active
          ? "bg-chocolate-50 text-chocolate-700"
          : "text-chocolate-600 hover:text-chocolate-800 hover:bg-chocolate-50"
      }`}
    >
      <Icon size={18} />
      {label}
    </Link>
  );
}

function navLinkMobile({ to, active, label, icon: Icon }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
        active
          ? "bg-chocolate-50 text-chocolate-700"
          : "text-chocolate-600 hover:text-chocolate-800 hover:bg-chocolate-50"
      }`}
    >
      <Icon size={20} />
      {label}
    </Link>
  );
}
