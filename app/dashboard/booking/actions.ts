"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getStaff } from "@/lib/auth/staff";
import { createServiceClient } from "@/lib/supabase/server";

const idSchema = z.string().uuid();

function back(bookingId: string, notice: string): never {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/booking");
  revalidatePath(`/dashboard/booking/${bookingId}`);
  redirect(`/dashboard/booking/${bookingId}?notice=${notice}`);
}

/**
 * Manually confirm a payment received through WhatsApp.
 *
 * Reuses apply_payment_status(), the same idempotent function the Midtrans
 * webhook uses, so the booking transitions, reminders and slot-conflict
 * handling are identical. The event key makes double clicks harmless.
 */
export async function confirmManualPayment(formData: FormData) {
  const staff = await getStaff();
  if (!staff) redirect("/login");

  const parsed = idSchema.safeParse(formData.get("bookingId"));
  if (!parsed.success) redirect("/dashboard/booking?notice=invalid");
  const bookingId = parsed.data;

  const supabase = createServiceClient();

  const { data: booking } = await supabase
    .from("bookings")
    .select("id, booking_number, amount, booking_status, payment_status")
    .eq("id", bookingId)
    .maybeSingle();
  if (!booking) back(bookingId, "not_found");
  if (booking.payment_status === "paid") back(bookingId, "already_paid");

  let { data: payment } = await supabase
    .from("payments")
    .select("order_id, amount, status")
    .eq("booking_id", bookingId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!payment) {
    // Booking API could not create the payment row; create it now.
    const orderId = `WA-${booking.booking_number}`;
    const { error } = await supabase.from("payments").insert({
      booking_id: bookingId,
      order_id: orderId,
      amount: booking.amount,
      status: "pending",
      provider: "whatsapp_manual",
    });
    if (error) back(bookingId, "error");
    payment = { order_id: orderId, amount: booking.amount, status: "pending" };
  }

  const { data: result, error } = await supabase.rpc("apply_payment_status", {
    p_order_id: payment.order_id,
    p_status: "paid",
    p_gross_amount: payment.amount,
    p_event_key: `manual:${payment.order_id}:paid`,
    p_transaction_status: "manual_confirmed",
    p_status_code: "200",
    p_fraud_status: "accept",
    p_transaction_id: payment.order_id,
    p_payment_type: "whatsapp_manual",
    p_paid_at: new Date().toISOString(),
    p_metadata: { confirmed_by: staff.id, channel: "whatsapp" },
  });
  if (error) {
    console.error("apply_payment_status (manual) failed", error.code);
    back(bookingId, "error");
  }

  await supabase.from("audit_logs").insert({
    actor_id: staff.id,
    actor_type: "staff",
    action: "payment.manually_confirmed",
    entity_type: "booking",
    entity_id: bookingId,
    metadata: { order_id: payment.order_id },
  });

  const outcome = (result as { outcome?: string } | null)?.outcome ?? "updated";
  back(bookingId, outcome === "late_payment_conflict" ? "late_conflict" : outcome === "duplicate" ? "already_paid" : "paid");
}

const cancelSchema = z.object({
  bookingId: z.string().uuid(),
  reason: z.string().trim().max(500).optional(),
});

export async function cancelBookingByPsychologist(formData: FormData) {
  const staff = await getStaff();
  if (!staff) redirect("/login");

  const parsed = cancelSchema.safeParse({
    bookingId: formData.get("bookingId"),
    reason: formData.get("reason") ?? undefined,
  });
  if (!parsed.success) redirect("/dashboard/booking?notice=invalid");
  const { bookingId, reason } = parsed.data;

  const supabase = createServiceClient();
  const { error } = await supabase.rpc("cancel_booking", {
    p_booking_id: bookingId,
    p_cancelled_by: "psychologist",
    p_reason: reason || null,
    p_actor_id: staff.id,
    p_enforce_policy: false,
  });
  if (error) {
    back(bookingId, error.message?.includes("NOT_CANCELLABLE") ? "not_cancellable" : "error");
  }
  back(bookingId, "cancelled");
}
