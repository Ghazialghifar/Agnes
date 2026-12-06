import { NextResponse } from "next/server";

import { createPublicClient } from "@/lib/supabase/public";

export const dynamic = "force-dynamic";

/** Active services plus the public booking policy used by the booking form. */
export async function GET() {
  const supabase = createPublicClient();
  if (!supabase) {
    return NextResponse.json({ error: "Sistem booking belum terhubung ke database." }, { status: 503 });
  }

  const [services, settings] = await Promise.all([
    supabase
      .from("services")
      .select("id, slug, name, type, short_description, description, duration_minutes, price, meeting_platform, location, terms")
      .eq("active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("practice_settings")
      .select("min_client_age, underage_policy, payment_expiry_minutes, max_advance_days, min_notice_hours")
      .eq("id", 1)
      .maybeSingle(),
  ]);

  if (services.error || settings.error) {
    return NextResponse.json({ error: "Gagal memuat layanan. Silakan coba lagi." }, { status: 500 });
  }

  return NextResponse.json(
    {
      services: services.data,
      policy: settings.data
        ? {
            minClientAge: settings.data.min_client_age,
            underagePolicy: settings.data.underage_policy,
            paymentExpiryMinutes: settings.data.payment_expiry_minutes,
            maxAdvanceDays: settings.data.max_advance_days,
            minNoticeHours: settings.data.min_notice_hours,
          }
        : null,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
