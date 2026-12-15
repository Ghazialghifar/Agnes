/**
 * Supabase project URL, reduced to its origin (https://<ref>.supabase.co).
 *
 * The dashboard also shows longer URLs such as ".../rest/v1/". If one of those
 * is pasted into NEXT_PUBLIC_SUPABASE_URL, supabase-js appends its own path
 * again and PostgREST answers PGRST125 "Invalid path specified in request URL".
 * Normalising here makes both forms work.
 */
export function supabaseUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  if (!raw) return "";
  try {
    return new URL(raw).origin;
  } catch {
    return raw.replace(/\/+$/, "");
  }
}
