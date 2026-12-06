import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("services")
    .select("id, slug, name, type, short_description, duration_minutes, price, meeting_platform, location")
    .eq("active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    return NextResponse.json({ error: "Gagal memuat layanan" }, { status: 500 });
  }

  return NextResponse.json({ services: data });
}
