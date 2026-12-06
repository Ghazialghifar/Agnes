import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getAvailableSlots } from "@/lib/booking/availability";

const querySchema = z.object({
  serviceId: z.string().uuid(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "Parameter tidak valid" }, { status: 400 });
  }

  try {
    const days = await getAvailableSlots({
      serviceId: parsed.data.serviceId,
      fromDate: parsed.data.from,
      toDate: parsed.data.to,
    });
    return NextResponse.json({ days }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("availability failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Gagal memuat ketersediaan jadwal" }, { status: 500 });
  }
}
