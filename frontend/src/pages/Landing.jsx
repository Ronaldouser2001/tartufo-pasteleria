/**
 * Landing - Página principal con banner, catálogo destacado y botón PWA
 */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cake, ArrowRight, MapPin, Phone, Clock, Star } from "lucide-react";
import PWAInstallButton from "@/components/PWAInstallButton";

const PRODUCTOS_DESTACADOS = [
  {
    id: "1",
    nombre: "Torta Clásica de Chocolate",
    categoria: "tortas",
    descripcion: "Bizcocho de chocolate con ganache belga y cobertura aterciopelada.",
    precio_base: 45.0,
    imagen_url: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
    disponible: true,
  },
  {
    id: "2",
    nombre: "Torta de Tres Leches",
    categoria: "tortas",
    descripcion: "Esponjoso bizcocho bañado en tres leches con merengue tostado.",
    precio_base: 42.0,
    imagen_url: "https://images.unsplash.com/photo-1563825512-f978c82e323f?auto=format&fit=crop&w=800&q=80",
    disponible: true,
  },
  {
    id: "3",
    nombre: "Torta de Frutas Tropicales",
    categoria: "tortas",
    descripcion: "Crema pastelera y frutas frescas: mango, piña, fresa y kiwi.",
    precio_base: 48.0,
    imagen_url: "https://images.unsplash.com/photo-1544035513-7476c79f1b64?auto=format&fit=crop&w=800&q=80",
    disponible: true,
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-crema-50">
      <PWAInstallButton />

      {/* Hero Banner */}
      <header className="relative bg-chocolate-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1558961264-4d9d9067c15d?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center opacity-60" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/20 text-gold-300 text-xs font-bold uppercase tracking-wider border border-gold-500/30 mb-4 backdrop-blur-sm">
              <Star size={14} className="text-gold-400" />
              Pastelería Artesanal - Huancayo, Perú
            </span>
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl leading-tight mb-6 text-balance">
              Delicias hechas con <br />
              <span className="text-gold-400 italic">alma y tradición</span>
            </h1>
            <p className="text-chocolate-200 text-lg sm:text-xl mb-8 max-w-lg leading-relaxed">
              Tortas personalizadas, cupcakes y repostería fina para cada celebración.
              Adelanto del 50 %, entrega anticipada y notificaciones en tiempo real.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to="/catalogo"
                className="btn-gold"
              >
                <ArrowRight size={20} /> Ver Catálogo
              </Link>
              <Link
                to="/personalizar"
                className="btn-primary"
              >
                <Cake size={20} /> Personalizar Torta
              </Link>
            </div>
          </div>

          {/* Tarjetas de confianza */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: MapPin, texto: "Huancayo, Perú", sub: "Delivery local" },
              { icon: Clock, texto: "48 hrs mínimo", sub: "Anticipación personalizada" },
              { icon: Phone, texto: "Pago 50% adelanto", sub: "Tarjeta / Yape" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20">
                <div className="w-8 h-8 bg-gold-500/20 rounded-lg flex items-center justify-center text-gold-400">
                  <item.icon size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{item.texto}</p>
                  <p className="text-xs text-chocolate-300">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Catálogo destacado */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-display font-bold text-2xl text-chocolate-900">Lo más pedido</h2>
              <p className="text-chocolate-500 text-sm">Descubre nuestros sabores más populares</p>
            </div>
            <Link
              to="/catalogo"
              className="text-sm font-medium text-chocolate-600 hover:text-chocolate-800 flex items-center gap-1 transition-colors"
            >
              Ver todo <ArrowRight size={16} strokeWidth={2} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {PRODUCTOS_DESTACADOS.map((producto) => (
              <article key={producto.id} className="bg-white rounded-2xl overflow-hidden shadow-card border border-chocolate-100 hover:shadow-lg transition-all group">
                <div className="h-48 overflow-hidden">
                  <img
                    src={producto.imagen_url}
                    alt={producto.nombre}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-display font-semibold text-chocolate-900 text-lg">
                      {producto.nombre}
                    </h3>
                    <span className="text-dorado-600 font-bold text-lg">S/ {Number(producto.precio_base).toFixed(2)}</span>
                  </div>
                  <p className="text-chocolate-500 text-sm mb-4 line-clamp-2">{producto.descripcion}</p>
                  <Link
                    to="/catalogo"
                    className="w-full btn-secondary text-center"
                  >
                    Elegir este producto
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-chocolate-900 text-chocolate-200 py-12 border-t border-chocolate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-gold-500 rounded-lg flex items-center justify-center text-white font-bold">
                T
              </div>
              <span className="font-display font-bold text-xl text-white tracking-tight">Tartufo</span>
            </div>
            <p className="text-sm text-chocolate-400">
              © 2026 Tartufo Pastelería Artesanal. Huancayo, Perú.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
