import { supabase } from "@/lib/supabase";
import PropertyManagementView from "@/components/admin/PropertyManagementView";
import type { DbProperty } from "@/lib/supabase";
import { mapProperty } from "@/lib/properties";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Property Management — LuxeEstate Admin",
  description: "Manage your property portfolio and listings",
  robots: { index: false, follow: false },
};

export default async function AdminPropertiesPage() {
  // No is_active filter here: admin sees ALL properties (active and inactive)
  const { data } = await supabase
    .from("properties")
    .select("*")
    .order("created_at", { ascending: false });

  const properties = ((data as DbProperty[]) ?? []).map(mapProperty);

  return <PropertyManagementView properties={properties} />;
}
