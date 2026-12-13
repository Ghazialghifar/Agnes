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
  /** How clients address her. */
  callName: "Bu Agnes",
  psychologistTitle: "M.Psi., Psikolog",
  tagline: "Ruang Aman untuk Memahami Diri dan Bertumbuh",
  philosophy: "Pulih bukan berarti menjadi orang lain, melainkan kembali pulang pada dirimu sendiri.",
  /** Original wording of the philosophy, shown as a small line under the Indonesian version. */
  philosophyOriginal: "Healing isn't becoming someone new, it's coming home to yourself.",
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
  /** Portrait served from /public. Replace the file to change the photo. */
  photoUrl: "/images/bu-agnes.jpg",
  /** CSS object-position that keeps Bu Agnes in frame when the photo is cropped. */
  photoPosition: "47% 62%",
  instagramHandle: "agnira_",
  instagramUrl: "https://instagram.com/agnira_",
  /**
   * WhatsApp number used for payment confirmation and help, international
   * format without "+" or spaces, e.g. "6281234567890". Can be overridden
   * with NEXT_PUBLIC_WHATSAPP_NUMBER.
   */
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6285845496371",
  email: "agnesgusniar28@gmail.com",
  /** No fixed office: sessions take place at an agreed location in these areas. */
  practiceAreas: ["Kota Bekasi", "Kabupaten Bekasi"],
  practiceAddress: "Lokasi fleksibel di Kota Bekasi dan Kabupaten Bekasi, disepakati bersama klien.",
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

/** Public navigation. Labels are plain-language on purpose (mobile, social-media audience). */
export const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/tentang", label: "Profil Psikolog" },
  { href: "/layanan", label: "Layanan & Harga" },
  { href: "/ruang-jeda", label: "Ruang Jeda" },
  { href: "/faq", label: "Tanya Jawab" },
  { href: "/kontak", label: "Hubungi Kami" },
] as const;
