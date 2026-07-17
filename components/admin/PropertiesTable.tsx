import type { Property } from "@/lib/properties";

const LISTING_LABELS: Record<string, string> = {
  sale: "Venta",
  rent: "Alquiler",
};

const TYPE_LABELS: Record<string, string> = {
  house: "Casa",
  apartment: "Apartamento",
  villa: "Villa",
  penthouse: "Ático",
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function PropertiesTable({
  properties,
}: {
  properties: Property[];
}) {
  if (properties.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <span className="material-icons text-5xl block mb-3 opacity-30">
          home_work
        </span>
        <p>No hay propiedades registradas aún.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            <th className="text-left px-6 py-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
              Propiedad
            </th>
            <th className="text-left px-6 py-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
              Tipo
            </th>
            <th className="text-left px-6 py-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
              Precio
            </th>
            <th className="text-left px-6 py-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
              Detalles
            </th>
            <th className="text-left px-6 py-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
              Estado
            </th>
            <th className="text-left px-6 py-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
              Destacada
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {properties.map((p) => (
            <tr
              key={p.id}
              className="hover:bg-gray-50/60 transition-colors group"
            >
              {/* Imagen + Nombre */}
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-medium text-nordic-dark line-clamp-1 max-w-[200px]">
                      {p.title}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                      <span className="material-icons text-xs">
                        location_on
                      </span>
                      {p.location}
                    </p>
                  </div>
                </div>
              </td>

              {/* Tipo de propiedad */}
              <td className="px-6 py-4">
                <span className="text-gray-600">
                  {p.propertyType ? TYPE_LABELS[p.propertyType] ?? p.propertyType : "—"}
                </span>
              </td>

              {/* Precio */}
              <td className="px-6 py-4">
                <span className="font-semibold text-nordic-dark">
                  {formatPrice(p.price)}
                </span>
                {p.priceSuffix && (
                  <span className="text-xs text-gray-400 ml-1">
                    {p.priceSuffix}
                  </span>
                )}
              </td>

              {/* Habitaciones / Baños / Área */}
              <td className="px-6 py-4">
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <span className="material-icons text-xs">bed</span>
                    {p.beds}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="material-icons text-xs">bathtub</span>
                    {p.baths}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="material-icons text-xs">straighten</span>
                    {p.area}
                  </span>
                </div>
              </td>

              {/* Tipo de listado */}
              <td className="px-6 py-4">
                {p.listingType ? (
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                      p.listingType === "sale"
                        ? "bg-mosque/10 text-mosque"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    {LISTING_LABELS[p.listingType]}
                  </span>
                ) : (
                  <span className="text-gray-400 text-xs">—</span>
                )}
              </td>

              {/* Destacada */}
              <td className="px-6 py-4">
                {p.isFeatured ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                    <span className="material-icons text-xs">star</span>
                    Sí
                  </span>
                ) : (
                  <span className="text-gray-400 text-xs">No</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Footer con contador */}
      <div className="px-6 py-3 border-t border-gray-50 bg-gray-50/50">
        <p className="text-xs text-gray-400">
          Total: <span className="font-medium text-gray-600">{properties.length} propiedades</span>
        </p>
      </div>
    </div>
  );
}
