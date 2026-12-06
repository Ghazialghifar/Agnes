import { createServiceClient } from "@/lib/supabase/server";
import { getAvailableSlots } from "@/lib/booking/availability";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const serviceId = searchParams.get("serviceId");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  if (!serviceId || !from || !to) {
    return NextResponse.json({ error: "Parameter tidak lengkap" }, { status: 400 });
  }

  try {
    const days = await getAvailableSlots({ serviceId, fromDate: from, toDate: to });
    return NextResponse.json({ days });
  } catch (error) {
    console.error("Availability error:", error);
    return NextResponse.json({ error: "Gagal memuat ketersediaan jadwal" }, { status: 500 });
  }
}
