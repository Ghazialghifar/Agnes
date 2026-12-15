import { NextResponse } from "next/server";

import { createPublicClient } from "@/lib/supabase/public";
import { fetchActiveServices } from "@/lib/services/query";

export const dynamic = "force-dynamic";

/** Active services plus the public policy values used by the request form. */
export async function GET() {
  const supabase = createPublicClient();
  if (!supabase) {
    return NextResponse.json({ error: "Sistem pendaftaran belum terhubung ke database." }, { status: 503 });
  }

  const [services, settings] = await Promise.all([
    fetchActiveServices(supabase),
    supabase.from("practice_settings").select("min_client_age, underage_policy").eq("id", 1).maybeSingle(),
  ]);

  if (!services.services || settings.error) {
    return NextResponse.json({ error: "Gagal memuat layanan. Silakan coba lagi." }, { status: 500 });
  }

  return NextResponse.json(
    {
      services: services.services,
      /** True while the database still misses migration 7: sending the form would fail. */
      outdated: services.outdated,
      policy: {
        minClientAge: settings.data?.min_client_age ?? 18,
        underagePolicy: settings.data?.underage_policy ?? "",
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
