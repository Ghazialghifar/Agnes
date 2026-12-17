import { Resend } from "resend";
import { render } from "react-email";

import { BookingConfirmationEmail } from "./templates/booking-confirmation";

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  return apiKey ? new Resend(apiKey) : null;
}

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
  const resend = getResendClient();
  if (!resend) {
    return { error: "RESEND_API_KEY belum dikonfigurasi; email tidak dikirim." };
  }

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

/**
 * Outbox worker for the `notifications` table.
 *
 * NOT IMPLEMENTED YET: templates per notification_type are not built, so this
 * function deliberately leaves the queue untouched instead of marking rows as
 * "sent" without sending anything. Rows stay `pending` until the sender exists.
 */
export async function processNotificationQueue(
  _limit = 25,
): Promise<{ processed: number; failed: number; skipped: string }> {
  return {
    processed: 0,
    failed: 0,
    skipped: "Pengiriman email otomatis belum diimplementasikan; antrean notifikasi tidak diubah.",
  };
}
