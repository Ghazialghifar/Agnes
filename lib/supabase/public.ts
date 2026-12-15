import "server-only";

import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import type { CatalogService } from "@/lib/services/catalog";
import { fetchActiveServices } from "@/lib/services/query";
import { supabaseUrl } from "@/lib/supabase/env";

/**
 * Cookie-less anon client for public, read-only data (services, practice
 * settings). Subject to RLS like any anonymous visitor. Returns null when
 * Supabase is not configured so public pages can degrade gracefully.
 */
export function createPublicClient() {
  const url = supabaseUrl();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("your-project")) return null;

  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Active services ordered for display, or null if the database is unavailable. */
export async function getActiveServices(): Promise<CatalogService[] | null> {
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { services } = await fetchActiveServices(supabase);
  return services;
}
