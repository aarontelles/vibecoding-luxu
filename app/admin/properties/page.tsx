import { supabase } from "@/lib/supabase";
import PropertyManagementView from "@/components/admin/PropertyManagementView";
import type { DbProperty } from "@/lib/supabase";
import type { Property } from "@/lib/properties";

export const dynamic = "force-dynamic";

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
  title: "Property Management — LuxeEstate Admin",
  description: "Manage your property portfolio and listings",
  robots: { index: false, follow: false },
};

export default async function AdminPropertiesPage() {
  const { data } = await supabase
    .from("properties")
    .select("*")
    .order("created_at", { ascending: false });

  const properties: Property[] = ((data as DbProperty[]) ?? []).map(mapProperty);

  return <PropertyManagementView properties={properties} />;
}
