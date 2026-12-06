import "server-only";

import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

/**
 * Cookie-less anon client for public, read-only data (services, practice
 * settings). Subject to RLS like any anonymous visitor. Returns null when
 * Supabase is not configured so public pages can degrade gracefully.
 */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("your-project")) return null;

  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export type PublicService = {
  id: string;
  slug: string;
  name: string;
  type: "online" | "offline";
  short_description: string;
  description: string;
  duration_minutes: number;
  price: number;
  meeting_platform: string | null;
  location: string | null;
  terms: string;
};

/** Active services ordered for display, or null if the database is unavailable. */
export async function getActiveServices(): Promise<PublicService[] | null> {
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("services")
    .select("id, slug, name, type, short_description, description, duration_minutes, price, meeting_platform, location, terms")
    .eq("active", true)
    .order("sort_order", { ascending: true });
  if (error) return null;
  return data;
}
