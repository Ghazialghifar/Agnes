import { z } from "zod";

import { FOCUS_AREAS } from "@/lib/content/focus-areas";

/** Optional chips on the screening step: the ten "Area Pendampingan" from the psychologist. */
export const CONSULTATION_CATEGORIES: readonly string[] = FOCUS_AREAS.map((a) => a.short);

export const GENDER_OPTIONS = [
  { value: "perempuan", label: "Perempuan" },
  { value: "laki-laki", label: "Laki-laki" },
] as const;

export const MARITAL_STATUS_OPTIONS = [
  { value: "belum_menikah", label: "Belum menikah" },
  { value: "menikah", label: "Menikah" },
  { value: "cerai_hidup", label: "Cerai hidup" },
  { value: "cerai_mati", label: "Cerai mati" },
] as const;

export const PROBLEM_DURATIONS = [
  { value: "lt_1_month", label: "Kurang dari satu bulan" },
  { value: "1_6_months", label: "Satu hingga enam bulan" },
  { value: "6_12_months", label: "Enam hingga dua belas bulan" },
  { value: "gt_1_year", label: "Lebih dari satu tahun" },
  { value: "unsure", label: "Tidak yakin" },
] as const;

export const PROBLEM_FREQUENCIES = [
  { value: "daily", label: "Hampir setiap hari" },
  { value: "weekly", label: "Beberapa kali dalam seminggu" },
  { value: "monthly", label: "Beberapa kali dalam sebulan" },
  { value: "rarely", label: "Sesekali saja" },
] as const;

export const LAST_OCCURRENCES = [
  { value: "today", label: "Hari ini" },
  { value: "this_week", label: "Dalam seminggu terakhir" },
  { value: "this_month", label: "Dalam sebulan terakhir" },
  { value: "over_month", label: "Lebih dari sebulan yang lalu" },
] as const;

/** Asked by the previous form only. Kept so older requests still display correctly in the dashboard. */
export const DAILY_IMPACT_LEVELS = [
  { value: "not_much", label: "Tidak terlalu memengaruhi" },
  { value: "moderate", label: "Cukup memengaruhi" },
  { value: "severe", label: "Sangat memengaruhi" },
  { value: "hard_to_tell", label: "Sulit menilai" },
] as const;

export const PREVIOUS_CONSULTATION_OPTIONS = [
  { value: "yes", label: "Ya, pernah" },
  { value: "no", label: "Belum pernah" },
  { value: "prefer_not", label: "Tidak ingin menjawab" },
] as const;

/**
 * Screening questions, worded as the psychologist asked. Used by the form,
 * the review step and the dashboard so the wording stays identical.
 */
export const SCREENING_QUESTIONS = {
  initial_story: "Ceritakan sedikit masalah yang sedang kamu hadapi.",
  problem_duration: "Sudah berapa lama kamu menghadapi masalah tersebut?",
  problem_frequency: "Seberapa sering masalah tersebut mengganggumu?",
  last_occurrence: "Kapan terakhir kali masalah tersebut muncul?",
  problem_origin: "Ceritakan bagaimana awal mula masalah tersebut terjadi.",
  coping_efforts: "Usaha apa saja yang sudah kamu lakukan untuk mengatasi masalah tersebut?",
  previous_consultation: "Pernahkah kamu mendapatkan penanganan dari psikolog atau psikiater terkait masalah tersebut?",
  consultation_expectation: "Apa harapanmu dengan mengikuti layanan psikologi ini?",
} as const;

const optionalText = (max: number) => z.string().trim().max(max, `Maksimal ${max} karakter`).optional();

export const clientInfoSchema = z.object({
  full_name: z.string().trim().min(2, "Nama lengkap wajib diisi").max(100),
  gender: z.enum(["perempuan", "laki-laki"], { error: "Pilih jenis kelamin" }),
  age: z.coerce
    .number({ error: "Isi usia dalam angka" })
    .int("Isi usia dalam angka")
    .min(10, "Isi usia dengan benar")
    .max(100, "Isi usia dengan benar"),
  marital_status: z.enum(["belum_menikah", "menikah", "cerai_hidup", "cerai_mati"], {
    error: "Pilih status perkawinan",
  }),
  city: z.string().trim().min(2, "Domisili wajib diisi").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^(\+62|62|0)8[0-9]{7,12}$/, "Gunakan nomor WhatsApp Indonesia, contoh 081234567890"),
  /** Not asked anymore; accepted for compatibility. */
  email: z.string().trim().toLowerCase().email("Alamat email tidak valid").max(200).optional().or(z.literal("")),
});

export const consultationCategoriesSchema = z.object({
  categories: z
    .array(z.string().refine((v) => CONSULTATION_CATEGORIES.includes(v), { message: "Pilihan tidak valid" }))
    .max(10),
});

export const screeningSchema = z.object({
  initial_story: z
    .string()
    .trim()
    .min(10, "Ceritakan setidaknya satu atau dua kalimat")
    .max(3000, "Maksimal 3000 karakter"),
  problem_duration: z.enum(["lt_1_month", "1_6_months", "6_12_months", "gt_1_year", "unsure"], {
    error: "Pilih salah satu",
  }),
  problem_frequency: z.enum(["daily", "weekly", "monthly", "rarely"], { error: "Pilih salah satu" }),
  last_occurrence: z.enum(["today", "this_week", "this_month", "over_month"], { error: "Pilih salah satu" }),
  problem_origin: optionalText(2000),
  coping_efforts: optionalText(2000),
  previous_consultation: z.enum(["yes", "no", "prefer_not"], { error: "Pilih salah satu" }),
  previous_consultation_detail: optionalText(500),
  consultation_expectation: z
    .string()
    .trim()
    .min(3, "Tuliskan harapanmu, walau singkat")
    .max(1500, "Maksimal 1500 karakter"),
});

const mustAgree = z.literal(true, { error: "Persetujuan wajib diberikan" });

export const consentSchema = z.object({
  data_processing: mustAgree,
  screening_use: mustAgree,
  privacy_policy: mustAgree,
  terms: mustAgree,
  cancellation_policy: mustAgree,
});

/** Service-specific details collected on the first step. */
export const requestDetailsSchema = z.object({
  addon_codes: z.array(z.string().regex(/^[a-z0-9_-]{1,40}$/)).max(5),
  relationship_status: z.enum(["pranikah", "menikah_maks_2_tahun", "menikah_lebih_2_tahun"]).optional(),
  preferred_area: z.enum(["kota_bekasi", "kabupaten_bekasi", "diskusikan"]).optional(),
  preferred_times: z.array(z.enum(["Pagi", "Siang", "Sore", "Malam", "Hari kerja", "Akhir pekan"])).max(6),
  preferred_note: optionalText(300),
});

/** Same rules as consentSchema, but typed as boolean so checkboxes can start unchecked. */
const agreeBox = z.boolean().refine((v) => v, { message: "Persetujuan wajib diberikan" });

/** Multi-step request form (client side). All steps share one form instance. */
export const intakeFormSchema = z.object({
  request: requestDetailsSchema,
  client: clientInfoSchema,
  categories: consultationCategoriesSchema,
  screening: screeningSchema,
  consents: z.object({
    data_processing: agreeBox,
    screening_use: agreeBox,
    privacy_policy: agreeBox,
    terms: agreeBox,
    cancellation_policy: agreeBox,
  }),
});

export type IntakeFormInput = z.input<typeof intakeFormSchema>;
export type IntakeFormValues = z.output<typeof intakeFormSchema>;

/** Payload accepted by POST /api/requests (validated again on the server). */
export const consultationRequestSchema = z.object({
  serviceId: z.string().uuid(),
  request: requestDetailsSchema,
  client: clientInfoSchema,
  intake: z.object({
    categories: consultationCategoriesSchema,
    screening: screeningSchema,
    consents: consentSchema,
  }),
  /** Honeypot: real users never fill this hidden field. */
  website: z.string().max(0).optional(),
});

export type ClientInfo = z.infer<typeof clientInfoSchema>;
export type ConsultationCategories = z.infer<typeof consultationCategoriesSchema>;
export type Screening = z.infer<typeof screeningSchema>;
export type Consent = z.infer<typeof consentSchema>;
export type ConsultationRequest = z.infer<typeof consultationRequestSchema>;

export function labelOf(options: readonly { value: string; label: string }[], value: string | null | undefined) {
  return options.find((o) => o.value === value)?.label ?? value ?? "";
}
