import { siteConfig, whatsappLink } from "@/config/site";
import { formatDateLong, formatTimeWib } from "@/lib/datetime";
import { formatRupiah } from "@/lib/utils";

/**
 * Temporary payment channel: after the booking hold is created, the client is
 * sent to WhatsApp to arrange payment; the psychologist then confirms the
 * payment manually in the dashboard.
 *
 * PRIVACY: this message must only contain administrative booking data.
 * Never add screening answers, consultation categories or the client's story.
 */
export function buildPaymentWhatsappMessage(b: {
  bookingNumber: string;
  clientName: string;
  serviceName: string;
  startAt: string;
  endAt: string;
  amount: number;
}): string {
  return [
    `Halo ${siteConfig.psychologistName}, saya sudah mengisi booking konsultasi di website dan ingin melakukan pembayaran.`,
    "",
    `No. booking: ${b.bookingNumber}`,
    `Nama: ${b.clientName}`,
    `Layanan: ${b.serviceName}`,
    `Jadwal: ${formatDateLong(b.startAt)}, ${formatTimeWib(b.startAt)}–${formatTimeWib(b.endAt)} WIB`,
    `Biaya: ${formatRupiah(b.amount)}`,
    "",
    "Mohon informasi cara pembayarannya. Terima kasih.",
  ].join("\n");
}

export function paymentWhatsappUrl(b: Parameters<typeof buildPaymentWhatsappMessage>[0]): string | null {
  return whatsappLink(buildPaymentWhatsappMessage(b));
}

export const HELP_WHATSAPP_MESSAGE =
  `Halo, saya ingin bertanya terkait layanan konseling ${siteConfig.psychologistName}. ` +
  "Untuk booking, saya sudah membaca bahwa jadwal dipilih melalui website. Kendala/pertanyaan saya:";
