import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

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
  listing_type: "sale" | "rent" | null;
  property_type: "house" | "apartment" | "villa" | "penthouse" | null;
  created_at: string;
  slug: string | null;
  images: string[] | null;
  lat: number | null;
  lng: number | null;
};
