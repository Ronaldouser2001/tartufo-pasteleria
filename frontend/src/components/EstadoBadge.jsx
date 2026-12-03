/**
 * EstadoBadge - Insignica visual del estado del pedido
 */
export default function EstadoBadge({ estado }) {
  const variantes = {
    "Pendiente de pago": "bg-yellow-100 text-yellow-800 border border-yellow-200",
    Confirmado: "bg-green-100 text-green-800 border border-green-200",
    "En preparación": "bg-blue-100 text-blue-800 border border-blue-200",
    "Listo para entrega": "bg-purple-100 text-purple-800 border border-purple-200",
  };

  const clase = variantes[estado] || "bg-gray-100 text-gray-800 border border-gray-200";

  return (
    <span className={`badge-estado border ${clase}`}>
      {estado}
    </span>
  );
}
