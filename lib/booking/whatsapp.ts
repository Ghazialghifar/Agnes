import { siteConfig, whatsappLink } from "@/config/site";
import { formatRupiah } from "@/lib/utils";

/**
 * Messages that open WhatsApp with pre-filled text.
 *
 * PRIVACY: only administrative data. Never put screening answers,
 * consultation categories or the client's story in these messages.
 */

export function buildRequestWhatsappMessage(r: {
  requestNumber: string;
  clientName: string;
  serviceName: string;
  addons: { name: string; price: number }[];
  amount: number;
  preferredTimes: string[];
  preferredArea?: string;
  preferredNote?: string;
}): string {
  const lines = [
    `Halo ${siteConfig.callName}, saya sudah mengisi formulir konsultasi di website.`,
    "",
    `No. pendaftaran: ${r.requestNumber}`,
    `Nama: ${r.clientName}`,
    `Layanan: ${r.serviceName}`,
    ...r.addons.map((a) => `Tambahan: ${a.name} (${formatRupiah(a.price)})`),
    `Total biaya: ${formatRupiah(r.amount)}`,
  ];
  if (r.preferredArea) lines.push(`Area: ${r.preferredArea}`);
  if (r.preferredTimes.length > 0) lines.push(`Waktu yang saya harapkan: ${r.preferredTimes.join(", ")}`);
  if (r.preferredNote) lines.push(`Catatan jadwal: ${r.preferredNote}`);
  lines.push("", "Boleh minta info jadwal yang tersedia dan cara pembayarannya? Terima kasih.");
  return lines.join("\n");
}

export function requestWhatsappUrl(r: Parameters<typeof buildRequestWhatsappMessage>[0]): string | null {
  return whatsappLink(buildRequestWhatsappMessage(r));
}

export function buildSeminarWhatsappMessage(s: {
  contactName: string;
  institution: string;
  institutionType: string;
  topics: string[];
  format: string;
  preferredDate: string;
  participants: string;
  location: string;
  note: string;
}): string {
  const lines = [
    `Halo ${siteConfig.callName}, saya ingin mengundang untuk seminar.`,
    "",
    `Nama: ${s.contactName}`,
    `Instansi: ${s.institution} (${s.institutionType})`,
    `Topik: ${s.topics.join(", ")}`,
    `Format: ${s.format}`,
  ];
  if (s.preferredDate) lines.push(`Perkiraan tanggal: ${s.preferredDate}`);
  if (s.participants) lines.push(`Perkiraan peserta: ${s.participants}`);
  if (s.location) lines.push(`Lokasi: ${s.location}`);
  if (s.note) lines.push(`Catatan: ${s.note}`);
  lines.push("", "Mohon info ketersediaan dan langkah selanjutnya. Terima kasih.");
  return lines.join("\n");
}

export const HELP_WHATSAPP_MESSAGE =
  `Halo ${siteConfig.callName}, saya ingin bertanya terkait layanan konseling. ` +
  "Saya paham pendaftaran konsultasi dilakukan lewat website. Pertanyaan/kendala saya:";
