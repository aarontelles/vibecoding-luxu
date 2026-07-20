import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/** Only use on the server — requires SUPABASE_SERVICE_ROLE_KEY */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export type DbUserRole = {
  id: string;
  user_id: string;
  role: "user" | "admin";
  created_at: string;
  updated_at: string;
};

export type DbProperty = {
  id: string;
  title: string;
  location: string;
  price: number;
  price_suffix: string | null;
  beds: number;
  baths: number;
  area: string;
  tag: string | null;
  tag_color: "nordic-dark" | "mosque" | "white" | null;
  image_url: string;
  is_featured: boolean;
  is_active: boolean;
  listing_type: "sale" | "rent" | null;
  property_type: "house" | "apartment" | "villa" | "penthouse" | null;
  created_at: string;
  slug: string | null;
  images: string[] | null;
  lat: number | null;
  lng: number | null;
  description?: string | null;
  year_built?: number | null;
  parking?: number | null;
  amenities?: string[] | null;
};
