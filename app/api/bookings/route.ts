import { createServiceClient } from "@/lib/supabase/server";
import { createMidtransTransaction } from "@/lib/payments/midtrans";
import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";

export async function POST(request: NextRequest) {
  const supabase = createServiceClient();

  try {
    const body = await request.json();
    const { serviceId, startAt, client, intake } = body;

    if (!serviceId || !startAt || !client || !intake) {
      return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
    }

    // Get practice settings for consent version
    const { data: settings } = await supabase
      .from("practice_settings")
      .select("consent_version")
      .eq("id", 1)
      .single();

    // Create booking hold via RPC
    const { data: result, error: rpcError } = await supabase.rpc("create_booking_hold", {
      p_service_id: serviceId,
      p_start_at: startAt,
      p_client: {
        full_name: client.full_name,
        nickname: client.nickname ?? null,
        email: client.email,
        phone: client.phone,
        date_of_birth: client.date_of_birth ?? null,
        gender: client.gender ?? null,
        city: client.city ?? null,
        occupation: client.occupation ?? null,
      },
      p_intake: {
        consultation_categories: intake.consultation_categories,
        other_category: intake.other_category ?? null,
        initial_story: intake.initial_story,
        problem_duration: intake.problem_duration,
        daily_activity_impact: intake.daily_activity_impact,
        previous_consultation: intake.previous_consultation,
        consultation_expectation: intake.consultation_expectation ?? null,
        consents: intake.consents,
        consent_version: settings?.consent_version ?? "2026-12-v1",
      },
    });

    if (rpcError) {
      console.error("Booking RPC error:", rpcError);
      
      const message = rpcError.message ?? "";
      if (message.includes("SLOT_TAKEN")) {
        return NextResponse.json({ error: "Slot sudah dipesan. Silakan pilih waktu lain." }, { status: 409 });
      }
      if (message.includes("SLOT_BLOCKED")) {
        return NextResponse.json({ error: "Slot tidak tersedia." }, { status: 400 });
      }
      if (message.includes("SLOT_TOO_SOON")) {
        return NextResponse.json({ error: "Booking minimal 1 jam sebelum sesi." }, { status: 400 });
      }
      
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

    // Create payment record
    const orderId = `ORD-${booking.booking_number}-${Date.now().toString(36).toUpperCase()}`;
    
    const { error: paymentError } = await supabase.from("payments").insert({
      booking_id: booking.booking_id,
      order_id: orderId,
      amount: booking.amount,
      status: "pending",
      provider: "midtrans",
      expires_at: booking.hold_expires_at,
    });

    if (paymentError) {
      console.error("Payment insert error:", paymentError);
      return NextResponse.json({ error: "Gagal membuat transaksi pembayaran." }, { status: 500 });
    }

    // Create Midtrans transaction
    const payment = await createMidtransTransaction({
      orderId,
      amount: booking.amount,
      clientName: client.full_name,
      clientEmail: client.email,
      clientPhone: client.phone,
      serviceName: booking.service_name,
      bookingNumber: booking.booking_number,
    });

    // Update payment with snap token
    await supabase
      .from("payments")
      .update({ snap_token: payment.snapToken, redirect_url: payment.redirectUrl })
      .eq("order_id", orderId);

    return NextResponse.json({
      bookingId: booking.booking_id,
      bookingNumber: booking.booking_number,
      orderId,
      redirectUrl: payment.redirectUrl,
      holdExpiresAt: booking.hold_expires_at,
    });
  } catch (error) {
    console.error("Booking creation error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan. Silakan coba lagi." }, { status: 500 });
  }
}
