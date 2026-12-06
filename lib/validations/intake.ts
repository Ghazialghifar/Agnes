import { z } from "zod";

export const CONSULTATION_CATEGORIES = [
  "Hubungan atau percintaan",
  "Keluarga",
  "Pekerjaan atau pendidikan",
  "Kecemasan dan kekhawatiran",
  "Stres dan tekanan hidup",
  "Kepercayaan diri dan self-esteem",
  "Kehilangan atau kesedihan",
  "Pengembangan diri",
  "Lainnya",
] as const;

export const PROBLEM_DURATIONS = [
  { value: "lt_1_month", label: "Kurang dari satu bulan" },
  { value: "1_6_months", label: "Satu hingga enam bulan" },
  { value: "6_12_months", label: "Enam hingga dua belas bulan" },
  { value: "gt_1_year", label: "Lebih dari satu tahun" },
  { value: "unsure", label: "Tidak yakin" },
] as const;

export const DAILY_IMPACT_LEVELS = [
  { value: "not_much", label: "Tidak terlalu memengaruhi" },
  { value: "moderate", label: "Cukup memengaruhi" },
  { value: "severe", label: "Sangat memengaruhi" },
  { value: "hard_to_tell", label: "Sulit menilai" },
] as const;

export const PREVIOUS_CONSULTATION_OPTIONS = [
  { value: "yes", label: "Ya" },
  { value: "no", label: "Tidak" },
  { value: "prefer_not", label: "Tidak ingin menjawab" },
] as const;

export const clientInfoSchema = z.object({
  full_name: z.string().min(2, "Nama lengkap wajib diisi").max(100),
  nickname: z.string().max(30).optional(),
  email: z.string().email("Alamat email tidak valid").max(200),
  phone: z
    .string()
    .min(8, "Nomor WhatsApp tidak valid")
    .max(20)
    .regex(/^(\+62|62|0)?[0-9]{8,13}$/, "Gunakan format nomor Indonesia yang valid"),
  date_of_birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal lahir tidak valid").optional().or(z.literal("")),
  gender: z.string().max(20).optional(),
  city: z.string().max(100).optional(),
  occupation: z.string().max(100).optional(),
});

export const consultationCategoriesSchema = z.object({
  categories: z.array(z.enum(CONSULTATION_CATEGORIES)).min(1, "Pilih minimal satu kategori"),
  other_category: z.string().max(200).optional(),
});

export const screeningSchema = z.object({
  initial_story: z
    .string()
    .min(10, "Ceritakan setidaknya 10 karakter")
    .max(3000, "Cerita maksimal 3000 karakter"),
  problem_duration: z.enum(["lt_1_month", "1_6_months", "6_12_months", "gt_1_year", "unsure"]),
  daily_activity_impact: z.enum(["not_much", "moderate", "severe", "hard_to_tell"]),
  previous_consultation: z.enum(["yes", "no", "prefer_not"]),
  consultation_expectation: z.string().max(1500).optional(),
});

export const consentSchema = z.object({
  data_processing: z.literal(true, { errorMap: () => ({ message: "Persetujuan wajib diberikan" }) }),
  screening_use: z.literal(true, { errorMap: () => ({ message: "Persetujuan wajib diberikan" }) }),
  privacy_policy: z.literal(true, { errorMap: () => ({ message: "Persetujuan wajib diberikan" }) }),
  terms: z.literal(true, { errorMap: () => ({ message: "Persetujuan wajib diberikan" }) }),
  cancellation_policy: z.literal(true, { errorMap: () => ({ message: "Persetujuan wajib diberikan" }) }),
});

export type ClientInfo = z.infer<typeof clientInfoSchema>;
export type ConsultationCategories = z.infer<typeof consultationCategoriesSchema>;
export type Screening = z.infer<typeof screeningSchema>;
export type Consent = z.infer<typeof consentSchema>;
