/**
 * Panel Administrativo - Rol admin
 * Gestión de pedidos (cambio de estado con push FCM), CRUD productos, CRUD insumos
 * con indicadores visuales rojo cuando stock_actual <= stock_minimo (RN04)
 */
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Edit2,
  Trash2,
  Bell,
  Loader2,
  ShieldAlert,
  Box,
  List,
  Settings,
  Calendar,
  User,
  X,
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
  deleteDoc,
  addDoc,
} from "@/services/firebase";
import { db, auth, onAuthStateChanged, signOut } from "@/services/firebase";
import { api } from "@/services/api";
import EstadoBadge from "@/components/EstadoBadge";

const ESTADOS_PEDIDO = [
  "Pendiente de pago",
  "Confirmado",
  "En preparación",
  "Listo para entrega",
];

export default function AdminPanel() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [pestaña, setPestaña] = useState("pedidos"); // pedidos | productos | insumos

  // Datos
  const [pedidos, setPedidos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [insumos, setInsumos] = useState([]);
  const [cargando, setCargando] = useState(true);

  // Formularios
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalTipo, setModalTipo] = useState("producto"); // producto | insumo
  const [formulario, setFormulario] = useState({});

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) {
        navigate("/login");
        return;
      }
      setUsuario({ uid: user.uid, email: user.email, rol: user.rol || "cliente" });
      if (user.rol !== "admin") {
        toast.error("Acceso denegado: se requiere rol administrador");
        navigate("/");
        return;
      }
      inicializarDatos();
    });
    return () => unsub();
  }, [navigate]);

  const inicializarDatos = () => {
    setCargando(true);

    // Pedidos en tiempo real
    const qPedidos = query(
      collection(db, "pedidos"),
      orderBy("creado_en", "desc")
    );
    const unsubPedidos = onSnapshot(qPedidos, (snap) => {
      setPedidos(
        snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      );
    });

    // Productos
    const unsubProductos = onSnapshot(
      collection(db, "productos"),
      (snap) => {
        setProductos(
          snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        );
      }
    );

    // Insumos
    const unsubInsumos = onSnapshot(
      collection(db, "insumos"),
      (snap) => {
        setInsumos(
          snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        );
      }
    );

    return () => {
      unsubPedidos();
      unsubProductos();
      unsubInsumos();
      setCargando(false);
    };
  };

  // ---- Acciones ----

  const cambiarEstadoPedido = async (id, nuevoEstado) => {
    try {
      await api.patch(`/pedidos/${id}/estado`, { estado: nuevoEstado });
      toast.success(`Estado actualizado a "${nuevoEstado}". Notificación push enviada al cliente.`);
    } catch (error) {
      toast.error(error.message || "Error actualizando el estado");
    }
  };

  const guardarProducto = async (e) => {
    e.preventDefault();
    try {
      if (formulario.id) {
        await api.patch(`/productos/${formulario.id}`, formulario);
        toast.success("Producto actualizado");
      } else {
        await api.post("/productos", formulario);
        toast.success("Producto creado");
      }
      setModalAbierto(false);
      setFormulario({});
    } catch (error) {
      toast.error(error.message || "Error guardando producto");
    }
  };

  const eliminarProducto = async (id) => {
    if (!window.confirm("¿Eliminar este producto?")) return;
    try {
      await api.delete(`/productos/${id}`);
      toast.success("Producto eliminado");
    } catch (error) {
      toast.error(error.message || "Error eliminando producto");
    }
  };

  const guardarInsumo = async (e) => {
    e.preventDefault();
    try {
      if (formulario.id) {
        await api.patch(`/insumos/${formulario.id}`, formulario);
        toast.success("Insumo actualizado");
      } else {
        await api.post("/insumos", formulario);
        toast.success("Insumo creado");
      }
      setModalAbierto(false);
      setFormulario({});
    } catch (error) {
      toast.error(error.message || "Error guardando insumo");
    }
  };

  const eliminarInsumo = async (id) => {
    if (!window.confirm("¿Eliminar este insumo?")) return;
    try {
      await api.delete(`/insumos/${id}`);
      toast.success("Insumo eliminado");
    } catch (error) {
      toast.error(error.message || "Error eliminando insumo");
    }
  };

  const insumosCriticos = insumos.filter(
    (i) => i.stock_actual <= i.stock_minimo
  );

  if (cargando) {
    return (
      <div className="min-h-screen bg-crema-50 flex items-center justify-center">
        <Loader2 size={32} className="text-chocolate-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-crema-50">
      {/* Header admin */}
      <header className="bg-chocolate-900 text-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gold-500 rounded-lg flex items-center justify-center text-white font-bold">
                <ShieldAlert size={20} />
              </div>
              <div>
                <h1 className="font-display font-bold text-xl text-white">Panel Admin</h1>
                <p className="text-xs text-chocolate-300">
                  {usuario?.email} · Rol: Administrador
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  auth.signOut();
                  navigate("/");
                }}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors text-sm"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Pestañas */}
        <div className="flex gap-1 mb-8 border-b border-chocolate-200">
          <button
            onClick={() => setPestaña("pedidos")}
            className={`px-6 py-3 text-sm font-medium transition-all ${
              pestaña === "pedidos"
                ? "bg-chocolate-600 text-white shadow-gold border-b-2 border-chocolate-600"
                : "text-chocolate-600 hover:bg-chocolate-50"
            }`}
          >
            <List size={18} className="mr-2" />
            Gestión de pedidos
          </button>
          <button
            onClick={() => setPestaña("productos")}
            className={`px-6 py-3 text-sm font-medium transition-all ${
              pestaña === "productos"
                ? "bg-chocolate-600 text-white shadow-gold border-b-2 border-chocolate-600"
                : "text-chocolate-600 hover:bg-chocolate-50"
            }`}
          >
            <Box size={18} className="mr-2" />
            Catálogo de productos
          </button>
          <button
            onClick={() => setPestaña("insumos")}
            className={`px-6 py-3 text-sm font-medium transition-all ${
              pestaña === "insumos"
                ? "bg-chocolate-600 text-white shadow-gold border-b-2 border-chocolate-600"
                : "text-chocolate-600 hover:bg-chocolate-50"
            }`}
          >
            <Settings size={18} className="mr-2" />
            Insumos e inventario
            {insumosCriticos.length > 0 && (
              <span className="ml-2 px-2 py-0.5 rounded text-xs bg-red-100 text-red-700 font-bold">
                ⚠ {insumosCriticos.length} crítico
              </span>
            )}
          </button>
        </div>

        {/* PESTAÑA: PEDIDOS */}
        {pestaña === "pedidos" && (
          <div className="bg-white rounded-2xl shadow-card border border-chocolate-100 overflow-hidden">
            <div className="p-6 border-b border-chocolate-100">
              <h2 className="font-display font-bold text-lg text-chocolate-900">Pedidos entrantes</h2>
              <p className="text-xs text-chocolate-500 mt-1">
                Cambia el estado para notificar al cliente por push FCM
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-chocolate-100">
                    <th className="px-6 py-3 text-xs font-medium text-chocolate-500 uppercase">Pedido</th>
                    <th className="px-6 py-3 text-xs font-medium text-chocolate-500 uppercase">Cliente</th>
                    <th className="px-6 py-3 text-xs font-medium text-chocolate-500 uppercase">Total</th>
                    <th className="px-6 py-3 text-xs font-medium text-chocolate-500 uppercase">Estado</th>
                    <th className="px-6 py-3 text-xs font-medium text-chocolate-500 uppercase">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {pedidos.map((pedido) => (
                    <tr
                      key={pedido.id}
                      className="border-b border-chocolate-50 hover:bg-chocolate-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-chocolate-900">
                          #{pedido.id.slice(0, 8).toUpperCase()}
                        </p>
                        <p className="text-xs text-chocolate-400">
                          {new Date(pedido.fecha_entrega).toLocaleDateString("es-PE")}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-chocolate-900">
                          {pedido.cliente_nombre}
                        </p>
                        <p className="text-xs text-chocolate-400">{pedido.usuario_id}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-chocolate-900">
                          S/ {pedido.total.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <EstadoBadge estado={pedido.estado} />
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={pedido.estado}
                          onChange={(e) =>
                            cambiarEstadoPedido(pedido.id, e.target.value)
                          }
                          className="text-sm border border-chocolate-200 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-chocolate-500 outline-none"
                        >
                          {ESTADOS_PEDIDO.map((estado) => (
                            <option key={estado} value={estado}>
                              {estado}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {pedidos.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-chocolate-400">
                        No hay pedidos registrados
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PESTAÑA: PRODUCTOS */}
        {pestaña === "productos" && (
          <div className="bg-white rounded-2xl shadow-card border border-chocolate-100 overflow-hidden">
            <div className="p-6 border-b border-chocolate-100 flex justify-between items-center">
              <div>
                <h2 className="font-display font-bold text-lg text-chocolate-900">Catálogo de productos</h2>
                <p className="text-xs text-chocolate-500 mt-1">CRUD de productos del catálogo</p>
              </div>
              <button
                onClick={() => {
                  setModalTipo("producto");
                  setFormulario({});
                  setModalAbierto(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-chocolate-600 text-white text-sm font-medium rounded-lg hover:bg-chocolate-700 transition-colors"
              >
                <Plus size={16} /> Nuevo producto
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
              {productos.map((producto) => (
                <div
                  key={producto.id}
                  className="border border-chocolate-100 rounded-xl p-4 bg-white"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="font-medium text-chocolate-900">{producto.nombre}</h4>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        producto.disponible
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {producto.disponible ? "Disponible" : "No disponible"}
                    </span>
                  </div>
                  <p className="text-xs text-chocolate-500 mb-3 line-clamp-2">
                    {producto.descripcion}
                  </p>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm font-bold text-chocolate-900">
                      S/ {Number(producto.precio_base).toFixed(2)}
                    </span>
                    <span className="text-xs text-chocolate-400 uppercase">
                      {producto.categoria}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setModalTipo("producto");
                        setFormulario({ ...producto });
                        setModalAbierto(true);
                      }}
                      className="flex-1 px-3 py-2 text-xs bg-chocolate-100 text-chocolate-700 rounded hover:bg-chocolate-200 transition-colors"
                    >
                      <Edit2 size={14} className="mr-1" /> Editar
                    </button>
                    <button
                      onClick={() => eliminarProducto(producto.id)}
                      className="px-3 py-2 text-xs bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
              {productos.length === 0 && (
                <div className="col-span-3 text-center py-12 text-chocolate-400">
                  No hay productos en el catálogo
                </div>
              )}
            </div>
          </div>
        )}

        {/* PESTAÑA: INSUMOS */}
        {pestaña === "insumos" && (
          <div className="bg-white rounded-2xl shadow-card border border-chocolate-100 overflow-hidden">
            <div className="p-6 border-b border-chocolate-100 flex justify-between items-center">
              <div>
                <h2 className="font-display font-bold text-lg text-chocolate-900">Insumos e inventario</h2>
                <p className="text-xs text-chocolate-500 mt-1">
                  Alerta crítica (rojo) cuando stock_actual ≤ stock_minimo (RN04)
                </p>
              </div>
              <button
                onClick={() => {
                  setModalTipo("insumo");
                  setFormulario({});
                  setModalAbierto(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-chocolate-600 text-white text-sm font-medium rounded-lg hover:bg-chocolate-700 transition-colors"
              >
                <Plus size={16} /> Nuevo insumo
              </button>
            </div>
            <div className="overflow-x-auto p-6">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-chocolate-100">
                    <th className="px-6 py-3 text-xs font-medium text-chocolate-500 uppercase">Insumo</th>
                    <th className="px-6 py-3 text-xs font-medium text-chocolate-500 uppercase">Unidad</th>
                    <th className="px-6 py-3 text-xs font-medium text-chocolate-500 uppercase">Stock actual</th>
                    <th className="px-6 py-3 text-xs font-medium text-chocolate-500 uppercase">Mínimo</th>
                    <th className="px-6 py-3 text-xs font-medium text-chocolate-500 uppercase">Estado</th>
                    <th className="px-6 py-3 text-xs font-medium text-chocolate-500 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {insumos.map((insumo) => {
                    const critico = insumo.stock_actual <= insumo.stock_minimo;
                    return (
                      <tr
                        key={insumo.id}
                        className={`border-b border-chocolate-50 transition-colors ${
                          critico ? "bg-red-50" : "hover:bg-chocolate-50"
                        }`}
                      >
                        <td className="px-6 py-4">
                          <p className={`text-sm font-medium ${
                            critico ? "text-red-800 font-bold" : "text-chocolate-900"
                          }`}>
                            {insumo.nombre}
                          </p>
                        </td>
                        <td className="px-6 py-4 text-sm text-chocolate-600">
                          {insumo.unidad_medida}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`font-mono font-bold ${
                            critico ? "text-red-600" : "text-chocolate-900"
                          }`}>
                            {insumo.stock_actual}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-chocolate-600">
                          {insumo.stock_minimo}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${
                              critico
                                ? "bg-red-100 text-red-700 border border-red-200"
                                : "bg-green-100 text-green-700 border border-green-200"
                            }`}
                          >
                            {critico ? "● Crítico" : "● OK"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-1">
                            <button
                              onClick={() => {
                                setModalTipo("insumo");
                                setFormulario({ ...insumo });
                                setModalAbierto(true);
                              }}
                              className="p-2 text-chocolate-600 hover:text-chocolate-800"
                              title="Editar"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => eliminarInsumo(insumo.id)}
                              className="p-2 text-red-600 hover:text-red-800"
                              title="Eliminar"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {insumos.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-chocolate-400">
                        No hay insumos registrados
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {insumosCriticos.length > 0 && (
              <div className="bg-red-50 border border-red-100 rounded-xl p-4 mt-6">
                <h3 className="font-bold text-sm text-red-800 flex items-center gap-2 mb-2">
                  <AlertCircle size={16} /> {insumosCriticos.length} insumo(s) en stock crítico
                </h3>
                <ul className="text-xs text-red-700 space-y-1">
                  {insumosCriticos.map((i) => (
                    <li key={i.id}>
                      {i.nombre}: {i.stock_actual} {i.unidad_medida} (mínimo {i.stock_minimo})
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal CRUD */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full border border-chocolate-100">
            <div className="p-6 border-b border-chocolate-100 flex justify-between items-center">
              <h3 className="font-display font-bold text-lg text-chocolate-900">
                {modalTipo === "producto"
                  ? "Producto"
                  : "Insumo"} {formulario.id ? "Editar" : "Nuevo"}
              </h3>
              <button
                onClick={() => setModalAbierto(false)}
                className="text-chocolate-400 hover:text-chocolate-600"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={modalTipo === "producto" ? guardarProducto : guardarInsumo} className="p-6 space-y-4">
              {modalTipo === "producto" && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-chocolate-700 mb-1">Nombre</label>
                    <input
                      className="input-field"
                      value={formulario.nombre || ""}
                      onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-chocolate-700 mb-1">Categoría</label>
                    <input
                      className="input-field"
                      value={formulario.categoria || ""}
                      onChange={(e) => setFormulario({ ...formulario, categoria: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-chocolate-700 mb-1">Descripción</label>
                    <textarea
                      className="input-field"
                      rows={2}
                      value={formulario.descripcion || ""}
                      onChange={(e) => setFormulario({ ...formulario, descripcion: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-chocolate-700 mb-1">Precio base (S/)</label>
                    <input
                      type="number"
                      className="input-field"
                      value={formulario.precio_base || ""}
                      onChange={(e) => setFormulario({ ...formulario, precio_base: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-chocolate-700 mb-1">URL de imagen</label>
                    <input
                      className="input-field"
                      value={formulario.imagen_url || ""}
                      onChange={(e) => setFormulario({ ...formulario, imagen_url: e.target.value })}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formulario.disponible !== false}
                      onChange={(e) =>
                        setFormulario({ ...formulario, disponible: e.target.checked })
                      }
                    />
                    <label className="text-sm text-chocolate-700">Disponible</label>
                  </div>
                </>
              )}
              {modalTipo === "insumo" && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-chocolate-700 mb-1">Nombre</label>
                    <input
                      className="input-field"
                      value={formulario.nombre || ""}
                      onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-chocolate-700 mb-1">Unidad de medida</label>
                    <input
                      className="input-field"
                      value={formulario.unidad_medida || ""}
                      onChange={(e) => setFormulario({ ...formulario, unidad_medida: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-chocolate-700 mb-1">Stock actual</label>
                    <input
                      type="number"
                      className="input-field"
                      value={formulario.stock_actual || ""}
                      onChange={(e) => setFormulario({ ...formulario, stock_actual: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-chocolate-700 mb-1">Stock mínimo</label>
                    <input
                      type="number"
                      className="input-field"
                      value={formulario.stock_minimo || ""}
                      onChange={(e) => setFormulario({ ...formulario, stock_minimo: e.target.value })}
                    />
                  </div>
                </>
              )}
              <div className="flex gap-3 pt-4 border-t border-chocolate-100">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="flex-1 px-4 py-2 text-chocolate-600 font-medium rounded-lg hover:bg-chocolate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-chocolate-600 text-white font-medium rounded-lg hover:bg-chocolate-700 transition-colors"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
