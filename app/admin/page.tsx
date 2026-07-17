import { supabase } from "@/lib/supabase";
import { getAdminUsers, isServiceKeyConfigured } from "@/lib/admin";
import PropertiesTable from "@/components/admin/PropertiesTable";
import UsersTable from "@/components/admin/UsersTable";
import AdminTabs from "@/components/admin/AdminTabs";
import NavBar from "@/components/NavBar";
import type { DbProperty } from "@/lib/supabase";
import type { Property } from "@/lib/properties";

function mapProperty(row: DbProperty): Property {
  return {
    id: row.id,
    title: row.title,
    location: row.location,
    price: row.price,
    priceSuffix: row.price_suffix,
    beds: row.beds,
    baths: row.baths,
    area: row.area,
    tag: row.tag,
    tagColor: row.tag_color,
    imageUrl: row.image_url,
    isFeatured: row.is_featured,
    listingType: row.listing_type,
    propertyType: row.property_type,
    slug: row.slug || row.id,
    images: row.images && row.images.length > 0 ? row.images : [row.image_url],
    lat: row.lat || 37.4419,
    lng: row.lng || -122.143,
  };
}

export const metadata = {
  title: "Panel Admin — LuxeEstate",
  description: "Dashboard administrativo de LuxeEstate",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  // Fetch paralelo: propiedades + usuarios
  const [propertiesResult, users] = await Promise.all([
    supabase
      .from("properties")
      .select("*")
      .order("created_at", { ascending: false }),
    getAdminUsers(),
  ]);

  const properties: Property[] = (
    (propertiesResult.data as DbProperty[]) ?? []
  ).map(mapProperty);

  return (
    <>
      <NavBar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-nordic-dark flex items-center justify-center">
              <span className="material-icons text-white">admin_panel_settings</span>
            </div>
            <h1 className="text-3xl font-light text-nordic-dark tracking-tight">
              Panel <span className="font-semibold">Administrativo</span>
            </h1>
          </div>
          <p className="text-nordic-muted text-sm mt-1">
            Gestiona las propiedades y los roles de usuarios de LuxeEstate.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          <StatCard
            icon="home_work"
            label="Total Propiedades"
            value={properties.length}
            color="mosque"
          />
          <StatCard
            icon="star"
            label="Destacadas"
            value={properties.filter((p) => p.isFeatured).length}
            color="amber"
          />
          <StatCard
            icon="sell"
            label="En Venta"
            value={properties.filter((p) => p.listingType === "sale").length}
            color="green"
          />
          <StatCard
            icon="people"
            label="Usuarios"
            value={users.length}
            color="blue"
          />
        </div>

        {/* Tabs con contenido pre-renderizado */}
        <AdminTabs
          propertiesCount={properties.length}
          usersCount={users.length}
          propertiesTab={<PropertiesTable properties={properties} />}
          usersTab={
            isServiceKeyConfigured() ? (
              <UsersTable users={users} />
            ) : (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-amber-800">
                <div className="flex gap-3">
                  <span className="material-icons text-amber-600">warning</span>
                  <div>
                    <h3 className="font-semibold text-sm">Configuración de Service Role Key Requerida</h3>
                    <p className="text-xs mt-1 text-amber-700 leading-relaxed">
                      Para ver y gestionar los usuarios y sus roles, necesitas configurar la clave secreta de administración de tu base de datos.
                    </p>
                    <div className="mt-4 text-xs font-mono bg-white/60 p-3 rounded-lg border border-amber-200/50">
                      1. Ve al Dashboard de Supabase &rarr; Project Settings &rarr; API<br/>
                      2. Copia la clave secreta &quot;service_role&quot; (no la anon key)<br/>
                      3. Pégala en tu archivo .env.local:<br/>
                      <span className="font-bold text-nordic-dark mt-1 block">SUPABASE_SERVICE_ROLE_KEY=tu_clave_secreta_aquí</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          }
        />
      </div>
    </>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: number;
  color: "mosque" | "amber" | "green" | "blue";
}) {
  const colorMap = {
    mosque: "bg-mosque/10 text-mosque",
    amber: "bg-amber-50 text-amber-600",
    green: "bg-green-50 text-green-600",
    blue: "bg-blue-50 text-blue-600",
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colorMap[color]}`}
      >
        <span className="material-icons text-xl">{icon}</span>
      </div>
      <p className="text-2xl font-semibold text-nordic-dark">{value}</p>
      <p className="text-xs text-gray-400 mt-0.5">{label}</p>
    </div>
  );
}
