/**
 * ProductCard - Tarjeta de producto del catálogo
 */
import { Link } from "react-router-dom";
import { ShoppingCart, Heart } from "lucide-react";

export default function ProductCard({ producto, enCatalogo = true }) {
  const {
    id,
    nombre,
    categoria,
    descripcion,
    precio_base,
    imagen_url,
    disponible,
  } = producto;

  return (
    <article
      className={`card-producto group ${!disponible ? "opacity-70 grayscale" : ""}`}
    >
      <div className="relative h-48 overflow-hidden">
        {imagen_url ? (
          <img
            src={imagen_url}
            alt={nombre}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-chocolate-100 flex items-center justify-center">
            <div className="text-chocolate-300 text-sm font-medium">Sin imagen</div>
          </div>
        )}
        {!disponible && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-chocolate-900/90 text-white text-xs font-bold px-2 py-1 rounded uppercase">
              No disponible
            </span>
          </div>
        )}
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur p-2 rounded-lg shadow-sm transform translate-x-4 transition-transform duration-300 group-hover:translate-x-0">
          <Heart size={20} className="text-chocolate-600 hover:text-chocolate-800" />
        </div>
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-display font-semibold text-chocolate-900 text-lg leading-tight">
            {nombre}
          </h3>
          <span className="text-dorado-600 font-bold text-lg">
            S/ {Number(precio_base).toFixed(2)}
          </span>
        </div>
        <p className="text-chocolate-500 text-sm mb-3 line-clamp-2">{descripcion}</p>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-chocolate-400 uppercase tracking-wider">
            {categoria}
          </span>
          <button
            className="p-2 bg-chocolate-100 text-chocolate-600 rounded-lg hover:bg-chocolate-200 hover:text-chocolate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!disponible}
            aria-label={`Agregar ${nombre} al carrito`}
          >
            <ShoppingCart size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}
