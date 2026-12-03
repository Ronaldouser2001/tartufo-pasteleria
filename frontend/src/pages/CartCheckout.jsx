/**
 * CartCheckout - Carrito y checkout
 * Autocompletado DNI/RUC, cálculo 50% adelanto, simulación de pago (tarjeta / Yape)
 */
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CreditCard, Smartphone, ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { api } from "@/services/api";

const METODOS_PAGO = [
  { id: "tarjeta", label: "Tarjeta de crédito/débito", icon: CreditCard },
  { id: "yape", label: "Yape (Sandbox)", icon: Smartphone },
];

export default function CartCheckout() {
  const navigate = useNavigate();
  const [pedido, setPedido] = useState(null);
  [, setDocNumero] = useState("");
  [, setDocDatos] = useState(null);
  [, setDocCargando] = useState(false);
  [, setMetodo] = useState("tarjeta");
  [, setPagando] = useState(false);
  [, setPagoExitoso] = useState(false);

  useEffect(() => {
    const guardado = localStorage.getItem("tartufo_pedido_actual");
    if (guardado) {
      setPedido(JSON.parse(guardado));
    }
  }, []);

  const adelanto = pedido ? Math.round(pedido.total * 0.5 * 100) / 100 : 0;

  const consultarDocumento = async (e) => {
    const numero = e.target.value.replace(/\D/g, "");
    if (numero.length !== 8 && numero.length !== 11) {
      setDocDatos(null);
      return;
    }
    setDocCargando(true);
    try {
      const respuesta = await api.post("/utilidades/consulta-doc", { numero });
      setDocDatos(respuesta);
      toast.success(respuesta.simulado ? "Datos simulados (modo prueba)" : "Datos obtenidos");
    } catch (error) {
      setDocDatos(null);
      toast.error("No se pudo consultar el documento");
    } finally {
      setDocCargando(false);
    }
  };

  const procesarPago = async () => {
    if (!pedido) {
      toast.error("No hay pedido para pagar");
      return;
    }
    setPagando(true);
    try {
      // Simulación de pasarela de pago
      await new Promise((r) => setTimeout(r, 2000));

      const pedidoActualizado = {
        ...pedido,
        adelanto_pagado: adelanto,
        estado: adelanto >= pedido.total * 0.5 ? "Confirmado" : "Pendiente de pago",
      };

      localStorage.setItem("tartufo_pedido_actual", JSON.stringify(pedidoActualizado));
      setPagoExitoso(true);
      toast.success("Pago simulado procesado correctamente");
    } catch (error) {
      toast.error("Error procesando el pago");
    } finally {
      setPagando(false);
    }
  };

  if (!pedido) {
    return (
      <div className="min-h-screen bg-crema-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-chocolate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-chocolate-400">
            <CreditCard size={24} />
          </div>
          <h3 className="text-lg font-medium text-chocolate-900">No hay pedido en el carrito</h3>
          <p className="text-chocolate-500 text-sm">Ve al catálogo y personaliza una torta.</p>
          <button
            onClick={() => navigate("/catalogo")}
            className="mt-4 btn-primary"
          >
            Ir al catálogo <ArrowLeft size={18} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-crema-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate("/personalizar")} className="p-2 text-chocolate-500 hover:text-chocolate-800">
            <ArrowLeft size={20} />
          </button>
          <h2 className="font-display font-bold text-2xl text-chocolate-900">Checkout</h2>
        </div>

        {/* Resumen del pedido */}
        <div className="bg-white rounded-2xl p-6 shadow-card border border-chocolate-100 mb-8">
          <h3 className="font-display font-semibold text-lg text-chocolate-900 mb-4">Tu pedido</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-chocolate-100">
              <div>
                <p className="text-chocolate-900 font-medium">Torta personalizada</p>
                <p className="text-xs text-chocolate-500">{pedido.items?.[0]?.personalizacion?.tematica || "Personalizada"}</p>
              </div>
              <span className="font-bold text-chocolate-900">S/ {pedido.total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-chocolate-500 text-sm">Fecha estimada</span>
              <span className="text-chocolate-900 font-medium text-sm">
                {new Date(pedido.fecha_entrega).toLocaleDateString("es-PE")}
              </span>
            </div>
          </div>
        </div>

        {/* Datos del cliente */}
        <div className="bg-white rounded-2xl p-6 shadow-card border border-chocolate-100 mb-8">
          <h3 className="font-display font-semibold text-lg text-chocolate-900 mb-4 flex items-center gap-2">
            <CreditCard size={20} className="text-chocolate-600" />
            Datos del cliente
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-chocolate-700 mb-1">
                DNI o RUC
              </label>
              <div className="relative">
                <input
                  type="text"
                  className="input-field pr-12"
                  placeholder="Ej: 12345678 o 10123456789"
                  maxLength="11"
                  onChange={consultarDocumento}
                  value={setDocNumero || ""}
                />
                {setDocCargando && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <Loader2 size={16} className="text-chocolate-600 animate-spin" />
                  </div>
                )}
              </div>
              {setDocDatos && (
                <div className="mt-2 p-3 bg-chocolate-50 rounded-lg border border-chocolate-100">
                  <p className="text-xs text-chocolate-700 font-medium">
                    {setDocDatos.simulado ? "⚠️ Datos simulados" : "✅ Datos verificados"}
                  </p>
                  <p className="text-sm text-chocolate-900">
                    {setDocDatos.nombre || setDocDatos.razon_social || "Nombre no disponible"}
                  </p>
                  <p className="text-xs text-chocolate-500">
                    {setDocDatos.tipo} {setDocDatos.numero}
                  </p>
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-chocolate-700 mb-1">
                Nombre / Razón social
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="Nombre completo o razón social"
                defaultValue={setDocDatos?.nombre || setDocDatos?.razon_social || ""}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-chocolate-700 mb-1">
                Teléfono de contacto
              </label>
              <input
                type="tel"
                className="input-field"
                placeholder="+51 9XX XXX XXX"
              />
            </div>
          </div>
        </div>

        {/* Pago */}
        <div className="bg-white rounded-2xl p-6 shadow-card border border-chocolate-100 mb-8">
          <h3 className="font-display font-semibold text-lg text-chocolate-900 mb-4">Método de pago</h3>
          <div className="space-y-3">
            {METODOS_PAGO.map((metodo) => (
              <button
                key={metodo.id}
                onClick={() => setMetodo(metodo.id)}
                className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${
                  setMetodo === metodo.id
                    ? "bg-chocolate-50 border-chocolate-600 text-chocolate-900 font-semibold shadow-[0_0_10px_rgba(74,44,26,0.15)]"
                    : "bg-white border-chocolate-200 text-chocolate-600 hover:bg-chocolate-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <metodo.icon size={20} />
                  <span>{metodo.label}</span>
                </div>
                {setMetodo === metodo.id && <CheckCircle2 size={18} className="text-chocolate-600" />}
              </button>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-chocolate-100">
            <div className="flex justify-between mb-2">
              <span className="text-chocolate-600 text-sm">Total del pedido</span>
              <span className="font-bold text-chocolate-900">S/ {pedido.total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between mb-1">
              <span className="text-xs text-chocolate-400 uppercase">Adelanto 50 % obligatorio (RN01)</span>
              <span className="text-gold-600 font-bold">S/ {adelanto.toFixed(2)}</span>
            </div>
            <p className="text-xs text-chocolate-500 mt-2">
              Cancellations con menos de 24 horas no tienen devolución del adelanto (RN03).
            </p>
          </div>

          <button
            onClick={procesarPago}
            disabled={setPagando}
            className="w-full btn-gold py-4 disabled:opacity-60 mt-4"
          >
            {setPagando ? (
              <>
                <Loader2 size={20} className="mr-2 animate-spin" />
                Procesando pago...
              </>
            ) : (
              `Pagar S/ ${adelanto.toFixed(2)} (50 % adelanto)`
            )}
          </button>
        </div>

        {setPagoExitoso && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
              <CheckCircle2 size={24} />
            </div>
            <h3 className="font-bold text-lg text-green-900">¡Pago exitoso!</h3>
            <p className="text-green-700 text-sm mt-2">
              Tu pedido ha sido confirmado con el adelanto del 50 %. Te enviaremos notificaciones push cuando cambie el estado.
            </p>
            <button
              onClick={() => navigate("/mis-pedidos")}
              className="mt-4 btn-primary"
            >
              Ver mis pedidos
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
