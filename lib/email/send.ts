import { Resend } from "resend";
import { render } from "react-email";

import { BookingConfirmationEmail } from "./templates/booking-confirmation";

const resend = new Resend(process.env.RESEND_API_KEY);

interface SendBookingConfirmationParams {
  to: string;
  clientName: string;
  bookingNumber: string;
  serviceName: string;
  serviceType: "online" | "offline";
  startAt: string;
  endAt: string;
  amount: number;
  meetingLink?: string | null;
  offlineLocation?: string | null;
  mapsUrl?: string | null;
  rescheduleUrl: string;
  cancellationUrl: string;
  practiceName: string;
  practiceEmail: string;
}

export async function sendBookingConfirmationEmail(
  params: SendBookingConfirmationParams,
): Promise<{ id: string } | { error: string }> {
  const html = await render(
    <BookingConfirmationEmail
      clientName={params.clientName}
      bookingNumber={params.bookingNumber}
      serviceName={params.serviceName}
      serviceType={params.serviceType}
      startAt={params.startAt}
      endAt={params.endAt}
      amount={params.amount}
      meetingLink={params.meetingLink}
      offlineLocation={params.offlineLocation}
      mapsUrl={params.mapsUrl}
      rescheduleUrl={params.rescheduleUrl}
      cancellationUrl={params.cancellationUrl}
      practiceName={params.practiceName}
      practiceEmail={params.practiceEmail}
    />,
  );

  const { data, error } = await resend.emails.send(
    {
      from: process.env.EMAIL_FROM ?? "Konsultasi <noreply@example.com>",
      to: params.to,
      subject: `Konfirmasi Booking ${params.bookingNumber} — ${params.practiceName}`,
      html,
    },
    { idempotencyKey: `booking-confirmation:${params.bookingNumber}` },
  );

  if (error) {
    return { error: error.message };
  }

  return { id: data.id };
}

export async function processNotificationQueue(limit = 25): Promise<{ processed: number; failed: number }> {
  const { createServiceClient } = await import("@/lib/supabase/server");
  const supabase = createServiceClient();

  const { data: notifications, error } = await supabase.rpc("claim_due_notifications", { p_limit: limit });

  if (error || !notifications?.length) {
    return { processed: 0, failed: 0 };
  }

  let processed = 0;
  let failed = 0;

  for (const n of notifications) {
    // Placeholder: in production, render the appropriate template based on n.notification_type.
    // For now, mark as sent.
    const { error: updateError } = await supabase
      .from("notifications")
      .update({ status: "sent", sent_at: new Date().toISOString(), locked_at: null })
      .eq("id", n.id);

    if (updateError) {
      failed++;
    } else {
      processed++;
    }
  }

  return { processed, failed };
}
