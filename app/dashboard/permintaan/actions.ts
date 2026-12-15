"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getStaff } from "@/lib/auth/staff";
import { createServiceClient } from "@/lib/supabase/server";
import { wibTimeToDate } from "@/lib/datetime";

const updateSchema = z.object({
  requestId: z.string().uuid(),
  status: z.enum(["new", "contacted", "scheduled", "completed", "cancelled"]),
  payment_status: z.enum(["unpaid", "paid", "refunded"]),
  scheduled_date: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]),
  scheduled_time: z.union([z.literal(""), z.string().regex(/^\d{2}:\d{2}$/)]),
  admin_note: z.string().trim().max(500),
});

/**
 * Update the administrative state of a request (status, agreed time, payment).
 * Runs with the service role after a server-side staff check; every change is audited.
 */
export async function updateRequest(formData: FormData) {
  const staff = await getStaff();
  if (!staff) redirect("/login");

  const parsed = updateSchema.safeParse({
    requestId: formData.get("requestId"),
    status: formData.get("status"),
    payment_status: formData.get("payment_status"),
    scheduled_date: formData.get("scheduled_date") ?? "",
    scheduled_time: formData.get("scheduled_time") ?? "",
    admin_note: formData.get("admin_note") ?? "",
  });
  const id = typeof formData.get("requestId") === "string" ? String(formData.get("requestId")) : "";
  if (!parsed.success) redirect(`/dashboard/permintaan/${id}?notice=invalid`);
  const v = parsed.data;

  if (v.status === "scheduled" && (!v.scheduled_date || !v.scheduled_time)) {
    redirect(`/dashboard/permintaan/${v.requestId}?notice=need_schedule`);
  }

  const supabase = createServiceClient();
  const { data: current } = await supabase
    .from("consultation_requests")
    .select("status, payment_status, paid_at")
    .eq("id", v.requestId)
    .maybeSingle();
  if (!current) redirect("/dashboard/permintaan?notice=not_found");

  const scheduledAt =
    v.scheduled_date && v.scheduled_time ? wibTimeToDate(v.scheduled_date, v.scheduled_time).toISOString() : null;

  const { error } = await supabase
    .from("consultation_requests")
    .update({
      status: v.status,
      payment_status: v.payment_status,
      scheduled_at: scheduledAt,
      paid_at:
        v.payment_status === "paid" ? (current.paid_at ?? new Date().toISOString()) : v.payment_status === "unpaid" ? null : current.paid_at,
      admin_note: v.admin_note || null,
    })
    .eq("id", v.requestId);

  if (error) {
    console.error("update request failed", error.code);
    redirect(`/dashboard/permintaan/${v.requestId}?notice=error`);
  }

  await supabase.from("audit_logs").insert({
    actor_id: staff.id,
    actor_type: "staff",
    action: "request.updated",
    entity_type: "consultation_request",
    entity_id: v.requestId,
    metadata: {
      status: { from: current.status, to: v.status },
      payment_status: { from: current.payment_status, to: v.payment_status },
      scheduled_at: scheduledAt,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/permintaan");
  redirect(`/dashboard/permintaan/${v.requestId}?notice=saved`);
}
