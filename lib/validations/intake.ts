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

export const GENDER_OPTIONS = [
  { value: "perempuan", label: "Perempuan" },
  { value: "laki-laki", label: "Laki-laki" },
  { value: "tidak_ingin_menjawab", label: "Tidak ingin menjawab" },
] as const;

const optionalText = (max: number) => z.string().trim().max(max).optional();

export const clientInfoSchema = z.object({
  full_name: z.string().trim().min(2, "Nama lengkap wajib diisi").max(100),
  nickname: optionalText(30),
  date_of_birth: z
    .string({ error: "Tanggal lahir wajib diisi" })
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal lahir wajib diisi"),
  gender: z.string().max(30).optional(),
  phone: z
    .string()
    .trim()
    .regex(/^(\+62|62|0)8[0-9]{7,12}$/, "Gunakan nomor WhatsApp Indonesia, contoh 081234567890"),
  email: z.string().trim().toLowerCase().email("Alamat email tidak valid").max(200),
  city: optionalText(100),
  occupation: optionalText(100),
});

export const consultationCategoriesSchema = z
  .object({
    categories: z.array(z.enum(CONSULTATION_CATEGORIES)).min(1, "Pilih minimal satu kategori"),
    other_category: optionalText(200),
  })
  .refine((v) => !v.categories.includes("Lainnya") || (v.other_category ?? "").length > 0, {
    message: "Tuliskan kategori lainnya",
    path: ["other_category"],
  });

export const screeningSchema = z.object({
  initial_story: z
    .string()
    .trim()
    .min(10, "Ceritakan setidaknya 10 karakter")
    .max(3000, "Cerita maksimal 3000 karakter"),
  problem_duration: z.enum(["lt_1_month", "1_6_months", "6_12_months", "gt_1_year", "unsure"], {
    error: "Pilih salah satu",
  }),
  daily_activity_impact: z.enum(["not_much", "moderate", "severe", "hard_to_tell"], {
    error: "Pilih salah satu",
  }),
  previous_consultation: z.enum(["yes", "no", "prefer_not"], { error: "Pilih salah satu" }),
  consultation_expectation: optionalText(1500),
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
