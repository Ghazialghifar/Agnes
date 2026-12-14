import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import { LEGACY_SERVICE_COLUMNS, SERVICE_COLUMNS, toCatalogService, type CatalogService } from "@/lib/services/catalog";

/** Postgres "undefined_column": the database is missing a newer migration. */
const UNDEFINED_COLUMN = "42703";

export const OUTDATED_DB_HINT =
  "Database Supabase belum diperbarui. Jalankan supabase/migrations/20261213000007_intake_v2_and_pricing.sql di SQL Editor.";

/**
 * Active services in display order. If the database has not run migration 7
 * yet, falls back to the older columns so the public pages still show the
 * services, and logs what to do. Returns null when the query fails.
 */
export async function fetchActiveServices(
  supabase: SupabaseClient<Database>,
): Promise<{ services: CatalogService[] | null; outdated: boolean }> {
  const current = await supabase
    .from("services")
    .select(SERVICE_COLUMNS)
    .eq("active", true)
    .order("sort_order", { ascending: true });
  if (!current.error) return { services: (current.data ?? []).map(toCatalogService), outdated: false };

  if (current.error.code !== UNDEFINED_COLUMN) {
    console.error("services query failed:", current.error.code, current.error.message);
    return { services: null, outdated: false };
  }

  console.error(OUTDATED_DB_HINT);
  const legacy = await supabase
    .from("services")
    .select(LEGACY_SERVICE_COLUMNS)
    .eq("active", true)
    .order("sort_order", { ascending: true });
  if (legacy.error) {
    console.error("services query failed:", legacy.error.code, legacy.error.message);
    return { services: null, outdated: true };
  }
  return {
    services: (legacy.data ?? []).map((r) => toCatalogService({ ...r, eligible_relationship_status: null })),
    outdated: true,
  };
}
