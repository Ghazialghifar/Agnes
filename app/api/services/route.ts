import { NextResponse } from "next/server";

import { createPublicClient } from "@/lib/supabase/public";
import { SERVICE_COLUMNS, toCatalogService } from "@/lib/services/catalog";

export const dynamic = "force-dynamic";

/** Active services plus the public policy values used by the request form. */
export async function GET() {
  const supabase = createPublicClient();
  if (!supabase) {
    return NextResponse.json({ error: "Sistem pendaftaran belum terhubung ke database." }, { status: 503 });
  }

  const [services, settings] = await Promise.all([
    supabase.from("services").select(SERVICE_COLUMNS).eq("active", true).order("sort_order", { ascending: true }),
    supabase.from("practice_settings").select("min_client_age, underage_policy").eq("id", 1).maybeSingle(),
  ]);

  if (services.error || settings.error) {
    return NextResponse.json({ error: "Gagal memuat layanan. Silakan coba lagi." }, { status: 500 });
  }

  return NextResponse.json(
    {
      services: (services.data ?? []).map(toCatalogService),
      policy: {
        minClientAge: settings.data?.min_client_age ?? 18,
        underagePolicy: settings.data?.underage_policy ?? "",
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
