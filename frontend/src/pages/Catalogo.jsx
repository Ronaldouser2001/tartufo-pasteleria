/**
 * Catálogo - Lista de productos con filtros por categoría
 * Consulta GET /api/v1/productos del backend
 */
import { useState, useEffect } from "react";
import { Search, Filter, Cake, Cookie, Plus } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { toast } from "react-hot-toast";
import { api } from "@/services/api";

const CATEGORIAS = [
  { key: "todos", label: "Todos", icon: null },
  { key: "tortas", label: "Tortas", icon: Cake },
  { key: "cupcakes", label: "Cupcakes", icon: Cake },
  { key: "reposteria", label: "Repostería", icon: Cookie },
];

export default function Catalogo() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  [, setError] = useState(null);
  [, setFiltro] = useState("todos");

  useEffect(() => {
    cargarProductos();
  }, []);

  async function cargarProductos() {
    try {
      setCargando(true);
      const respuesta = await api.get("/productos");
      setProductos(respuesta.productos || respuesta.data || []);
    } catch (error) {
      console.error("[Catalogo] Error:", error.message);
      toast.error("No se pudo cargar el catálogo. Modo offline disponible.");
    } finally {
      setCargando(false);
    }
  }

  const filtrados =
    filtro === "todos"
      ? productos
      : productos.filter((p) => p.categoria === filtro);

  if (cargando) {
    return (
      <div className="min-h-screen bg-crema-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 bg-chocolate-200 rounded-full animate-pulse" />
            <h1 className="font-display font-bold text-2xl text-chocolate-900 animate-pulse">Catálogo</h1>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-chocolate-100 animate-pulse">
                <div className="h-48 bg-chocolate-100" />
                <div className="p-4">
                  <div className="h-4 bg-chocolate-200 rounded w-3/4 mb-3" />
                  <div className="h-3 bg-chocolate-200 rounded w-1/2 mb-3" />
                  <div className="h-3 bg-chocolate-200 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-crema-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display font-bold text-3xl text-chocolate-900">Catálogo</h1>
            <p className="text-chocolate-500 text-sm">Productos disponibles para llevar o encargar</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              className="flex items-center gap-2 px-4 py-2 bg-white border border-chocolate-200 text-chocolate-700 rounded-lg text-sm font-medium hover:bg-chocolate-50 transition-colors"
            >
              <Search size={18} /> Buscar productos
            </button>
          </div>
        </div>

        {/* Filtros por categoría */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIAS.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setFiltro(cat.key)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                filtro === cat.key
                  ? "bg-chocolate-600 text-white shadow-gold"
                  : "bg-white text-chocolate-600 border border-chocolate-200 hover:bg-chocolate-50"
              }`}
            >
              {cat.icon && <cat.icon size={16} className="mr-1" />}
              {cat.label}
            </button>
          ))}
        </div>

        {/* Estado vacío */}
        {filtrados.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-chocolate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-chocolate-400">
              <Cake size={24} />
            </div>
            <h3 className="text-lg font-medium text-chocolate-900 mb-2">No hay productos en esta categoría</h3>
            <p className="text-chocolate-500 text-sm">Prueba con otra categoría o vuelve más tarde.</p>
          </div>
        )}

        {/* Grid de productos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtrados.map((producto) => (
            <ProductCard key={producto.id} producto={producto} />
          ))}
        </div>

        <div className="mt-8 text-center text-chocolate-400 text-xs">
          Los precios incluyen el cálculo del 50 % de adelanto obligatorio para tortas personalizadas.
        </div>
      </div>
    </div>
  );
}
