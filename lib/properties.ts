import { supabase, type DbProperty } from "./supabase";

export const PAGE_SIZE = 8;

export type Property = {
  id: string;
  title: string;
  location: string;
  price: number;
  priceSuffix: string | null;
  beds: number;
  baths: number;
  area: string;
  tag: string | null;
  tagColor: "nordic-dark" | "mosque" | "white" | null;
  imageUrl: string;
  isFeatured: boolean;
  listingType: "sale" | "rent" | null;
  propertyType: "house" | "apartment" | "villa" | "penthouse" | null;
  slug: string;
  images: string[];
  lat: number;
  lng: number;
};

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
    lat: row.lat || 37.4419, // Default to Palo Alto
    lng: row.lng || -122.1430,
  };
}

export async function getFeaturedProperties(): Promise<Property[]> {
  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .eq("is_featured", true)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching featured properties:", error);
    return [];
  }

  return (data as DbProperty[]).map(mapProperty);
}

export type PaginatedProperties = {
  data: Property[];
  count: number;
  totalPages: number;
  currentPage: number;
};

export async function getMarketProperties(
  page: number = 1,
  listingType?: "sale" | "rent"
): Promise<PaginatedProperties> {
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("properties")
    .select("*", { count: "exact" })
    .eq("is_featured", false)
    .order("created_at", { ascending: true });

  if (listingType) {
    query = query.eq("listing_type", listingType);
  }

  const { data, error, count } = await query.range(from, to);

  if (error) {
    console.error("Error fetching market properties:", error);
    return { data: [], count: 0, totalPages: 0, currentPage: page };
  }

  const total = count ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return {
    data: (data as DbProperty[]).map(mapProperty),
    count: total,
    totalPages,
    currentPage: page,
  };
}

export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(slug);
  const orQuery = isUuid ? `slug.eq.${slug},id.eq.${slug}` : `slug.eq.${slug}`;

  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .or(orQuery)
    .maybeSingle();

  if (error) {
    console.error("Error fetching property by slug:", JSON.stringify(error, null, 2));
    return null;
  }
  if (!data) {
    return null;
  }

  return mapProperty(data as DbProperty);
}
