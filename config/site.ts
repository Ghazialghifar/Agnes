/**
 * Public identity of the practice. Single place to edit name, contact and
 * photo until these fields are editable from Dashboard → Pengaturan.
 *
 * Prices, durations and schedules are NOT here: they live in the database
 * (tables `services` and `availability_rules`).
 *
 * Empty strings mean "not provided yet"; the UI hides or flags those items
 * instead of showing fake data.
 */
export const siteConfig = {
  brandName: "Psikolog Agnes",
  psychologistName: "Gusniar Octora Azhari",
  psychologistTitle: "M.Psi., Psikolog",
  tagline: "Ruang Aman untuk Memahami Diri dan Bertumbuh",
  philosophy: "Healing isn't becoming someone new, it's coming home to yourself.",
  /** About page. Leave empty until the psychologist provides the text; empty sections are hidden. */
  intro: "",
  education: [] as string[],
  experience: [] as string[],
  approach: "",
  focusAreas: [
    "Kecemasan",
    "Depresi",
    "Gangguan penyesuaian",
    "Trauma dalam keluarga",
    "Konflik pasangan",
    "Gangguan emosional",
  ],
  // Original file is HEIC, which browsers cannot display. `tr=f-jpg` asks
  // ImageKit to deliver it as JPEG.
  photoUrl: "https://ik.imagekit.io/bvy564cc0/Agnes.HEIC?tr=f-jpg,w-900",
  instagramHandle: "agnira_",
  instagramUrl: "https://instagram.com/agnira_",
  /**
   * WhatsApp number used for payment confirmation and help, international
   * format without "+" or spaces, e.g. "6281234567890". Can be overridden
   * with NEXT_PUBLIC_WHATSAPP_NUMBER.
   */
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  email: "",
  practiceAddress: "",
  mapsUrl: "",
  licenseNumber: "",
} as const;

export function isWhatsappConfigured(): boolean {
  return /^62\d{8,13}$/.test(siteConfig.whatsappNumber);
}

export function whatsappLink(message?: string): string | null {
  if (!isWhatsappConfigured()) return null;
  const base = `https://wa.me/${siteConfig.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function formatWhatsappDisplay(): string {
  const n = siteConfig.whatsappNumber;
  return n ? `+${n}` : "";
}
