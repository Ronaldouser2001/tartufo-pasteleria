/**
 * CakePersonalizer - Formulario paso a paso para personalizar tortas
 * Valida RN02 (>= 48h), calcula adelanto 50% (RN01), sube imagen de referencia a Firebase Storage
 */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Image,
  Clock,
  Cake,
  Droplet,
  Palette,
  MessageSquare,
  Calendar,
  AlertCircle,
  Save,
} from "lucide-react";
import { toast } from "react-hot-toast";
import {
  subirImagenReferencia,
  collection,
  addDoc,
  doc,
  setDoc,
} from "@/services/firebase";
import { db } from "@/services/firebase";
import { api } from "@/services/api";

const PASOS = [
  { key: "tamano", label: "Tamaño", icon: Cake },
  { key: "sabor", label: "Sabor de bizcocho", icon: Droplet },
  { key: "relleno", label: "Relleno", icon: Palette },
  { key: "tematica", label: "Temática", icon: MessageSquare },
  { key: "dedicatoria", label: "Dedicatoria", icon: MessageSquare },
  { key: "fecha", label: "Fecha y hora", icon: Calendar },
  { key: "imagen", label: "Imagen de referencia", icon: Image },
  { key: "resumen", label: "Resumen y precio", icon: CheckCircle2 },
];

const OPCIONES = {
  tamano: [
    { id: "pequena", label: "Pequeña (6-8 porciones)", precio: 35 },
    { id: "mediana", label: "Mediana (10-14 porciones)", precio: 55 },
    { id: "grande", label: "Grande (16-20 porciones)", precio: 75 },
  ],
  sabor: [
    { id: "vainilla", label: "Vainilla clásica", precio: 0 },
    { id: "chocolate", label: "Chocolate belga", precio: 8 },
    { id: "maracuya", label: "Maracuyá", precio: 10 },
    { id: "red velvet", label: "Red Velvet", precio: 12 },
  ],
  relleno: [
    { id: "manjar", label: "Manjar blanco", precio: 0 },
    { id: "frambuesa", label: "Frambuesa", precio: 6 },
    { id: "chocolate", label: "Ganache de chocolate", precio: 8 },
    { id: "dulce_leche", label: "Dulce de leche", precio: 4 },
  ],
  tematica: [
    { id: "clasica", label: "Clásica", precio: 0 },
    { id: "cumpleanos", label: "Cumpleaños", precio: 10 },
    { id: "boda", label: "Boda", precio: 25 },
    { id: "infantil", label: "Infantil", precio: 15 },
    { id: "personalizada", label: "Diseño personalizado", precio: 20 },
  ],
};

export default function CakePersonalizer() {
  const navigate = useNavigate();
  const [pasoActual, setPasoActual] = useState(0);
  const [formulario, setFormulario] = useState({
    tamano: "",
    sabor: "",
    relleno: "",
    tematica: "",
    dedicatoria: "",
    fecha_entrega: "",
    imagen_ref_url: "",
  });
  const [imagenArchivo, setImagenArchivo] = useState(null);
  const [subiendo, setSubiendo] = useState(false);
  const [precioTotal, setPrecioTotal] = useState(0);
  const [adelanto, setAdelanto] = useState(0);

  const paso = PASOS[pasoActual];

  // Calcular precio dinámicamente
  const calcularPrecio = () => {
    const sumaPorcion = OPCIONES.tamano.find((o) => o.id === formulario.tamano)?.precio || 0;
    const sumaSabor = OPCIONES.sabor.find((o) => o.id === formulario.sabor)?.precio || 0;
    const sumaRelleno = OPCIONES.relleno.find((o) => o.id === formulario.relleno)?.precio || 0;
    const sumaTematica = OPCIONES.tematica.find((o) => o.id === formulario.tematica)?.precio || 0;
    const total = sumaPorcion + sumaSabor + sumaRelleno + sumaTematica;
    setPrecioTotal(total);
    setAdelanto(Math.round(total * 0.5 * 100) / 100);
  };

  const campoActual = paso.key;

  const manejarCambio = (valor) => {
    setFormulario((prev) => ({ ...prev, [campoActual]: valor }));
    calcularPrecio();
  };

  const siguientePaso = () => {
    // Validaciones básicas por paso
    if (campoActual === "fecha_entrega") {
      const ahora = new Date();
      const entrega = new Date(formulario.fecha_entrega);
      const diferenciaHoras = (entrega - ahora) / (1000 * 60 * 60);
      if (diferenciaHoras < 48) {
        toast.error("La fecha de entrega debe ser al menos 48 horas después de ahora (RN02)");
        return;
      }
    }
    if (pasoActual < PASOS.length - 1) {
      setPasoActual((p) => p + 1);
    }
  };

  const anteriorPaso = () => {
    if (pasoActual > 0) setPasoActual((p) => p - 1);
  };

  const subirYGuardarPedido = async () => {
    if (!formulario.tamano || !formulario.sabor || !formulario.fecha_entrega) {
      toast.error("Completa los campos obligatorios antes de continuar");
      return;
    }

    setSubiendo(true);
    try {
      let imagenUrl = formulario.imagen_ref_url;
      if (imagenArchivo) {
        imagenUrl = await subirImagenReferencia(imagenArchivo);
      }

      const usuario = JSON.parse(localStorage.getItem("tartufo_usuario") || "{}");
      const uid = usuario.uid || "invitado";

      const pedido = {
        usuario_id: uid,
        cliente_nombre: usuario.nombre || "Cliente",
        items: [
          {
            nombre: `Torta personalizada - ${formulario.tematica}`,
            cantidad: 1,
            precio_unitario: precioTotal,
            personalizacion: {
              porciones: formulario.tamano,
              sabor_masa: formulario.sabor,
              relleno: formulario.relleno,
              tematica: formulario.tematica,
              dedicatoria: formulario.dedicatoria,
              imagen_ref_url: imagenUrl,
            },
          },
        ],
        personalizacion: {
          porciones: formulario.tamano,
          sabor_masa: formulario.sabor,
          relleno: formulario.relleno,
          tematica: formulario.tematica,
          dedicatoria: formulario.dedicatoria,
          imagen_ref_url: imagenUrl,
        },
        fecha_entrega: formulario.fecha_entrega,
        total: precioTotal,
        adelanto_pagado: 0, // Se pagará en el checkout
      };

      const respuesta = await api.post("/pedidos", pedido);

      if (respuesta.success) {
        // Guardar pedido localmente para el checkout
        localStorage.setItem("tartufo_pedido_actual", JSON.stringify(respuesta.pedido));
        toast.success("Pedido creado. Ahora pasa al checkout para pagar el 50 % de adelanto.");
        navigate("/checkout");
      } else {
        toast.error(respuesta.mensaje || "Error creando el pedido");
      }
    } catch (error) {
      console.error("[Personalizador] Error:", error);
      toast.error(error.message || "No se pudo crear el pedido");
    } finally {
      setSubiendo(false);
    }
  };

  const progreso = ((pasoActual + 1) / PASOS.length) * 100;

  return (
    <div className="min-h-screen bg-crema-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate("/catalogo")} className="p-2 text-chocolate-500 hover:text-chocolate-800">
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1">
            <h2 className="font-display font-bold text-2xl text-chocolate-900">
              Personaliza tu torta
            </h2>
            <p className="text-chocolate-500 text-sm">Paso {pasoActual + 1} de {PASOS.length} - {paso.label}</p>
          </div>
        </div>

        {/* Barra de progreso */}
        <div className="w-full bg-chocolate-200 rounded-full h-2 mb-8 overflow-hidden">
          <div
            className="bg-chocolate-600 h-full transition-all duration-500"
            style={{ width: `${progreso}%` }}
          />
        </div>

        {/* Contenido del paso */}
        {campoActual === "resumen" ? (
          <ResumenPedido
            formulario={formulario}
            precioTotal={precioTotal}
            adelanto={adelanto}
            imagenArchivo={imagenArchivo}
            onGuardar={subirYGuardarPedido}
            subiendo={subiendo}
          />
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-card border border-chocolate-100">
              <h3 className="font-display font-semibold text-xl text-chocolate-900 mb-4 flex items-center gap-2">
                <paso.icon size={20} className="text-chocolate-600" />
                {paso.label}
              </h3>
              {campoActual === "tamano" && <OpcionSeleccionable
                opciones={OPCIONES.tamano}
                valor={formulario.tamano}
                onCambio={manejarCambio}
                titulo="¿Cuántas porciones necesitas?"
              />}
              {campoActual === "sabor" && <OpcionSeleccionable
                opciones={OPCIONES.sabor}
                valor={formulario.sabor}
                onCambio={manejarCambio}
                titulo="Sabor del bizcocho"
              />}
              {campoActual === "relleno" && <OpcionSeleccionable
                opciones={OPCIONES.relleno}
                valor={formulario.relleno}
                onCambio={manejarCambio}
                titulo="Tipo de relleno"
              />}
              {campoActual === "tematica" && <OpcionSeleccionable
                opciones={OPCIONES.tematica}
                valor={formulario.tematica}
                onCambio={manejarCambio}
                titulo="Temática de la torta"
              />}
              {campoActual === "dedicatoria" && (
                <div>
                  <label className="block text-sm font-medium text-chocolate-700 mb-2">
                    Mensaje de dedicatoria (opcional)
                  </label>
                  <textarea
                    className="input-field"
                    rows={3}
                    placeholder="Ej: ¡Feliz cumpleaños, Sofía!"
                    value={formulario.dedicatoria}
                    onChange={(e) => manejarCambio(e.target.value)}
                  />
                </div>
              )}
              {campoActual === "fecha" && (
                <div>
                  <label className="block text-sm font-medium text-chocolate-700 mb-2">
                    Fecha y hora de entrega
                  </label>
                  <p className="text-xs text-chocolate-500 mb-3">
                    Debe ser al menos 48 horas después de ahora (regla RN02)
                  </p>
                  <input
                    type="datetime-local"
                    className="input-field"
                    min={new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().slice(0, 16)}
                    value={formulario.fecha_entrega}
                    onChange={(e) => manejarCambio(e.target.value)}
                  />
                </div>
              )}
              {campoActual === "imagen" && (
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-chocolate-700">
                    Sube una foto de referencia (opcional)
                  </label>
                  <div className="border-2 border-dashed border-chocolate-200 rounded-xl p-6 text-center hover:border-chocolate-400 transition-colors cursor-pointer"
                    onClick={() => document.getElementById("file-input").click()}
                  >
                    <Image size={32} className="mx-auto mb-2 text-chocolate-400" />
                    <p className="text-sm text-chocolate-600">Haz clic para subir imagen</p>
                    <input
                      id="file-input"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files[0]) {
                          setImagenArchivo(e.target.files[0]);
                          manejarCambio(e.target.files[0].name);
                        }
                      }}
                    />
                  </div>
                  {imagenArchivo && (
                    <div className="flex items-center gap-3 p-3 bg-chocolate-50 rounded-lg border border-chocolate-100">
                      <Image size={16} className="text-chocolate-600" />
                      <span className="text-sm text-chocolate-700 truncate">{imagenArchivo.name}</span>
                      <button
                        onClick={() => {
                          setImagenArchivo(null);
                          manejarCambio("");
                        }}
                        className="text-xs text-chocolate-400 hover:text-chocolate-800 underline"
                      >
                        Cambiar
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Resumen lateral del precio */}
            <div className="bg-chocolate-900 text-white rounded-2xl p-6 shadow-lg">
              <div className="flex justify-between mb-3">
                <span className="text-chocolate-300 text-sm">Subtotal</span>
                <span className="font-medium">S/ {precioTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between mb-1">
                <span className="text-xs text-chocolate-400 uppercase">Adelanto 50 % (RN01)</span>
                <span className="text-gold-400 font-bold">S/ {adelanto.toFixed(2)}</span>
              </div>
              <div className="h-px bg-chocolate-700 my-4" />
              <div className="flex justify-between text-xl font-bold">
                <span className="text-white">Total a pagar</span>
                <span className="text-gold-400">S/ {precioTotal.toFixed(2)}</span>
              </div>
              <p className="mt-3 text-xs text-chocolate-300">
                El adelanto del 50 % es obligatorio para confirmar el pedido.
              </p>
            </div>

            {/* Botones de navegación */}
            <div className="flex justify-between items-center pt-4">
              {pasoActual > 0 && (
                <button
                  onClick={anteriorPaso}
                  className="px-6 py-3 text-chocolate-600 font-medium hover:text-chocolate-800 transition-colors"
                >
                  Atrás
                </button>
              )}
              {pasoActual < PASOS.length - 1 ? (
                <button
                  onClick={siguientePaso}
                  disabled={!formulario[campoActual] && campoActual !== "dedicatoria" && campoActual !== "imagen"}
                  className="btn-primary"
                >
                  Siguiente <ChevronRight size={18} />
                </button>
              ) : (
                <button
                  onClick={siguientePaso}
                  className="btn-gold"
                >
                  Guardar y continuar <ChevronRight size={18} />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function OpcionSeleccionable({ opciones, valor, onCambio, titulo }) {
  return (
    <div>
      <p className="text-xs font-medium text-chocolate-500 uppercase tracking-wider mb-3">{titulo}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {opciones.map((opcion) => (
          <button
            key={opcion.id}
            onClick={() => onCambio(opcion.id)}
            className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${
              valor === opcion.id
                ? "bg-chocolate-50 border-chocolate-600 text-chocolate-900 font-semibold shadow-[0_0_10px_rgba(74,44,26,0.15)]"
                : "bg-white border-chocolate-200 text-chocolate-600 hover:bg-chocolate-50"
            }`}
          >
            <span>{opcion.label}</span>
            {opcion.precio > 0 && (
              <span className="text-xs font-bold text-dorado-600">+S/ {opcion.precio}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

function ResumenPedido({ formulario, precioTotal, adelanto, imagenArchivo, onGuardar, subiendo }) {
  const obtenerLabel = (arr, id) => arr.find((o) => o.id === id)?.label || id;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 shadow-card border border-chocolate-100">
        <h3 className="font-display font-semibold text-xl text-chocolate-900 mb-4 flex items-center gap-2">
          <CheckCircle2 size={20} className="text-gold-600" />
          Resumen del pedido
        </h3>
        <div className="space-y-4">
          <div className="flex justify-between text-sm">
            <span className="text-chocolate-500">Tamaño</span>
            <span className="text-chocolate-900 font-medium">{obtenerLabel(OPCIONES.tamano, formulario.tamano)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-chocolate-500">Sabor</span>
            <span className="text-chocolate-900 font-medium">{obtenerLabel(OPCIONES.sabor, formulario.sabor)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-chocolate-500">Relleno</span>
            <span className="text-chocolate-900 font-medium">{obtenerLabel(OPCIONES.relleno, formulario.relleno)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-chocolate-500">Temática</span>
            <span className="text-chocolate-900 font-medium">{obtenerLabel(OPCIONES.tematica, formulario.tematica)}</span>
          </div>
          {formulario.dedicatoria && (
            <div className="flex justify-between text-sm">
              <span className="text-chocolate-500">Dedicatoria</span>
              <span className="text-chocolate-900 font-medium italic">"{formulario.dedicatoria}"</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-chocolate-500">Fecha de entrega</span>
            <span className="text-chocolate-900 font-medium">{new Date(formulario.fecha_entrega).toLocaleString("es-PE")}</span>
          </div>
          {imagenArchivo && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-chocolate-500">Imagen de referencia</span>
              <span className="text-chocolate-900 font-medium">{imagenArchivo.name}</span>
            </div>
          )}
        </div>
      </div>

      <div className="bg-chocolate-900 text-white rounded-2xl p-6 shadow-lg">
        <div className="flex justify-between mb-3">
          <span className="text-chocolate-300 text-sm">Subtotal</span>
          <span className="font-medium">S/ {precioTotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between mb-1">
          <span className="text-xs text-chocolate-400 uppercase">Adelanto 50 % (RN01)</span>
          <span className="text-gold-400 font-bold">S/ {adelanto.toFixed(2)}</span>
        </div>
        <div className="h-px bg-chocolate-700 my-4" />
        <div className="flex justify-between text-xl font-bold mb-4">
          <span className="text-white">Total</span>
          <span className="text-gold-400">S/ {precioTotal.toFixed(2)}</span>
        </div>
        <button
          onClick={onGuardar}
          disabled={subiendo}
          className="w-full btn-gold disabled:opacity-60"
        >
          {subiendo ? "Guardando..." : "Guardar pedido y pasar al pago"}
        </button>
        <p className="mt-3 text-xs text-chocolate-300">
          Al guardar, se creará el pedido en estado "Pendiente de pago" hasta que completes el adelanto del 50 %.
        </p>
      </div>
    </div>
  );
}
