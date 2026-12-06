import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

import { createServiceClient } from "@/lib/supabase/server";
import { bookingRequestSchema } from "@/lib/validations/intake";
import { ageFromDateOfBirth } from "@/lib/datetime";
import { toWhatsAppNumber } from "@/lib/utils";
import { paymentWhatsappUrl } from "@/lib/booking/whatsapp";

/**
 * Create a booking hold (status pending_payment) together with the client's
 * intake/screening answers, then hand the client over to WhatsApp to arrange
 * payment. The psychologist confirms payment manually in the dashboard.
 *
 * Midtrans is intentionally not called here (temporary decision, see README
 * "Pembayaran sementara via WhatsApp").
 */

const RPC_ERRORS: Record<string, { status: number; message: string }> = {
  SLOT_TAKEN: { status: 409, message: "Slot ini baru saja dipesan orang lain. Silakan pilih waktu lain." },
  SLOT_BLOCKED: { status: 409, message: "Slot ini tidak tersedia. Silakan pilih waktu lain." },
  SLOT_TOO_SOON: { status: 400, message: "Slot ini sudah melewati batas minimal waktu booking. Silakan pilih jadwal lain." },
  SLOT_TOO_FAR: { status: 400, message: "Tanggal ini berada di luar jangka waktu booking yang tersedia." },
  SERVICE_UNAVAILABLE: { status: 400, message: "Layanan ini sedang tidak tersedia." },
  INVALID_CLIENT: { status: 400, message: "Data identitas tidak valid." },
};

function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  const parsed = bookingRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Beberapa data belum lengkap atau tidak valid. Periksa kembali formulir." },
      { status: 400 },
    );
  }
  const { serviceId, startAt, client, intake, website } = parsed.data;

  // Honeypot filled => silently reject (bots).
  if (website) {
    return NextResponse.json({ error: "Permintaan ditolak." }, { status: 400 });
  }

  let supabase: ReturnType<typeof createServiceClient>;
  try {
    supabase = createServiceClient();
  } catch {
    return NextResponse.json({ error: "Sistem booking belum terhubung ke database." }, { status: 503 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const ipHash = hash(`booking:${ip}`);

  const { data: allowed, error: rlError } = await supabase.rpc("rate_limit_hit", {
    p_key: `booking:${ipHash}`,
    p_limit: 5,
    p_window_seconds: 600,
  });
  if (rlError) {
    console.error("rate_limit_hit failed", rlError.code);
    return NextResponse.json({ error: "Sistem booking sedang bermasalah. Silakan coba lagi." }, { status: 500 });
  }
  if (!allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan booking. Silakan tunggu beberapa menit lalu coba lagi." },
      { status: 429 },
    );
  }

  const { data: settings } = await supabase
    .from("practice_settings")
    .select("min_client_age, underage_policy")
    .eq("id", 1)
    .maybeSingle();

  const age = ageFromDateOfBirth(client.date_of_birth);
  const minAge = settings?.min_client_age ?? 18;
  if (age === null) {
    return NextResponse.json({ error: "Tanggal lahir tidak valid." }, { status: 400 });
  }
  if (age < minAge) {
    return NextResponse.json(
      {
        error:
          settings?.underage_policy ||
          `Booking online diperuntukkan bagi klien berusia ${minAge} tahun ke atas. Silakan hubungi psikolog terlebih dahulu.`,
      },
      { status: 400 },
    );
  }

  const phone = toWhatsAppNumber(client.phone);

  const { data: result, error: rpcError } = await supabase.rpc("create_booking_hold", {
    p_service_id: serviceId,
    p_start_at: startAt,
    p_client: {
      full_name: client.full_name,
      nickname: client.nickname || null,
      email: client.email,
      phone,
      date_of_birth: client.date_of_birth,
      gender: client.gender || null,
      city: client.city || null,
      occupation: client.occupation || null,
    },
    p_intake: {
      consultation_categories: intake.categories.categories,
      other_category: intake.categories.categories.includes("Lainnya") ? intake.categories.other_category || null : null,
      initial_story: intake.screening.initial_story,
      problem_duration: intake.screening.problem_duration,
      daily_activity_impact: intake.screening.daily_activity_impact,
      previous_consultation: intake.screening.previous_consultation,
      consultation_expectation: intake.screening.consultation_expectation || null,
      consents: { ...intake.consents, agreed_at: new Date().toISOString() },
      consent_ip_hash: ipHash,
      consent_user_agent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
    },
  });

  if (rpcError) {
    const code = Object.keys(RPC_ERRORS).find((k) => rpcError.message?.includes(k));
    const known = code ? RPC_ERRORS[code] : undefined;
    if (code && known) {
      return NextResponse.json({ error: known.message, code }, { status: known.status });
    }
    // Never log request bodies: they contain screening content.
    console.error("create_booking_hold failed", rpcError.code);
    return NextResponse.json({ error: "Gagal membuat booking. Silakan coba lagi." }, { status: 500 });
  }

  const booking = result as {
    booking_id: string;
    booking_number: string;
    amount: number;
    start_at: string;
    end_at: string;
    hold_expires_at: string;
    service_name: string;
  };

  // Payment record for the manual WhatsApp flow. The order_id doubles as the
  // idempotency key when the psychologist confirms the payment.
  const { error: paymentError } = await supabase.from("payments").insert({
    booking_id: booking.booking_id,
    order_id: `WA-${booking.booking_number}`,
    amount: booking.amount,
    status: "pending",
    provider: "whatsapp_manual",
    expires_at: booking.hold_expires_at,
  });
  if (paymentError) {
    console.error("payments insert failed", paymentError.code);
    // The hold exists; the psychologist can still confirm it from the dashboard.
  }

  return NextResponse.json({
    bookingNumber: booking.booking_number,
    serviceName: booking.service_name,
    startAt: booking.start_at,
    endAt: booking.end_at,
    amount: booking.amount,
    holdExpiresAt: booking.hold_expires_at,
    whatsappUrl: paymentWhatsappUrl({
      bookingNumber: booking.booking_number,
      clientName: client.full_name,
      serviceName: booking.service_name,
      startAt: booking.start_at,
      endAt: booking.end_at,
      amount: booking.amount,
    }),
  });
}
