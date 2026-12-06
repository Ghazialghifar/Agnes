"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type FieldPath } from "react-hook-form";
import { format } from "date-fns";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  LoaderCircle,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Video,
} from "lucide-react";

import { cn, formatRupiah } from "@/lib/utils";
import { addDays, ageFromDateOfBirth, displayClock, formatDateLong, formatTimeWib, todayWib } from "@/lib/datetime";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar } from "@/components/ui/calendar";
import { RadioGroup, RadioCard } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  intakeFormSchema,
  CONSULTATION_CATEGORIES,
  PROBLEM_DURATIONS,
  DAILY_IMPACT_LEVELS,
  PREVIOUS_CONSULTATION_OPTIONS,
  GENDER_OPTIONS,
  type IntakeFormInput,
  type IntakeFormValues,
} from "@/lib/validations/intake";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
type Service = {
  id: string;
  slug: string;
  name: string;
  type: "online" | "offline";
  short_description: string;
  duration_minutes: number;
  price: number;
  meeting_platform: string | null;
  location: string | null;
};

type Policy = {
  minClientAge: number;
  underagePolicy: string;
  paymentExpiryMinutes: number;
  maxAdvanceDays: number;
  minNoticeHours: number;
};

type Slot = { time: string; startAt: string; endAt: string };

type BookingResult = {
  bookingNumber: string;
  serviceName: string;
  startAt: string;
  endAt: string;
  amount: number;
  holdExpiresAt: string;
  whatsappUrl: string | null;
};

const STEPS = [
  { id: "service", label: "Layanan" },
  { id: "schedule", label: "Jadwal" },
  { id: "identity", label: "Data diri" },
  { id: "needs", label: "Kebutuhan konsultasi" },
  { id: "screening", label: "Screening awal" },
  { id: "review", label: "Ringkasan & persetujuan" },
] as const;

/** Fields validated before leaving each form step. */
const STEP_FIELDS: Partial<Record<number, FieldPath<IntakeFormInput>[]>> = {
  2: [
    "client.full_name",
    "client.nickname",
    "client.date_of_birth",
    "client.gender",
    "client.phone",
    "client.email",
    "client.city",
    "client.occupation",
  ],
  3: ["categories.categories", "categories.other_category"],
  4: [
    "screening.initial_story",
    "screening.problem_duration",
    "screening.daily_activity_impact",
    "screening.previous_consultation",
    "screening.consultation_expectation",
  ],
};

const DEFAULT_VALUES: IntakeFormInput = {
  client: {
    full_name: "",
    nickname: "",
    date_of_birth: "",
    gender: "",
    phone: "",
    email: "",
    city: "",
    occupation: "",
  },
  categories: { categories: [], other_category: "" },
  screening: {
    initial_story: "",
    // Radio questions start unanswered on purpose.
    problem_duration: undefined as unknown as IntakeFormInput["screening"]["problem_duration"],
    daily_activity_impact: undefined as unknown as IntakeFormInput["screening"]["daily_activity_impact"],
    previous_consultation: undefined as unknown as IntakeFormInput["screening"]["previous_consultation"],
    consultation_expectation: "",
  },
  // Consents are NEVER pre-checked.
  consents: {
    data_processing: false,
    screening_use: false,
    privacy_policy: false,
    terms: false,
    cancellation_policy: false,
  },
};

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export function BookingFlow({ initialServiceSlug }: { initialServiceSlug?: string }) {
  const [step, setStep] = React.useState(0);
  const [services, setServices] = React.useState<Service[] | null>(null);
  const [policy, setPolicy] = React.useState<Policy | null>(null);
  const [loadError, setLoadError] = React.useState<string | null>(null);

  const [service, setService] = React.useState<Service | null>(null);
  const [days, setDays] = React.useState<Record<string, Slot[]>>({});
  const [daysLoading, setDaysLoading] = React.useState(false);
  const [daysError, setDaysError] = React.useState<string | null>(null);
  const [date, setDate] = React.useState("");
  const [slot, setSlot] = React.useState<Slot | null>(null);

  const [submitting, setSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<BookingResult | null>(null);
  const [honeypot, setHoneypot] = React.useState("");
  const topRef = React.useRef<HTMLDivElement>(null);

  const form = useForm<IntakeFormInput, unknown, IntakeFormValues>({
    resolver: zodResolver(intakeFormSchema),
    defaultValues: DEFAULT_VALUES,
    mode: "onTouched",
  });

  const loadAvailability = React.useCallback(async (svc: Service, maxDays: number) => {
    setDaysLoading(true);
    setDaysError(null);
    try {
      const from = todayWib();
      const to = addDays(from, maxDays);
      const res = await fetch(`/api/availability?serviceId=${svc.id}&from=${from}&to=${to}`, { cache: "no-store" });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "Gagal memuat jadwal.");
      const map: Record<string, Slot[]> = {};
      for (const d of body.days as { date: string; slots: Slot[] }[]) map[d.date] = d.slots;
      setDays(map);
      return map;
    } catch (err) {
      setDaysError(err instanceof Error ? err.message : "Gagal memuat jadwal.");
      setDays({});
      return {};
    } finally {
      setDaysLoading(false);
    }
  }, []);

  // Load services + policy
  React.useEffect(() => {
    let cancelled = false;
    fetch("/api/services")
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error ?? "Gagal memuat layanan.");
        return body as { services: Service[]; policy: Policy | null };
      })
      .then((body) => {
        if (cancelled) return;
        setServices(body.services);
        setPolicy(body.policy);
        const preselected = initialServiceSlug ? body.services.find((s) => s.slug === initialServiceSlug) : undefined;
        if (preselected) {
          setService(preselected);
          setStep(1);
          void loadAvailability(preselected, body.policy?.maxAdvanceDays ?? 30);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setLoadError(err instanceof Error ? err.message : "Gagal memuat layanan.");
      });
    return () => {
      cancelled = true;
    };
  }, [initialServiceSlug, loadAvailability]);

  /** Fetch fresh availability; drop the chosen slot if it was taken meanwhile. */
  const refreshSchedule = React.useCallback(
    (svc: Service, maxDays: number) =>
      loadAvailability(svc, maxDays).then((map) => {
        setSlot((current) => {
          if (!current) return current;
          const stillFree = Object.values(map).some((list) => list.some((s) => s.startAt === current.startAt));
          return stillFree ? current : null;
        });
      }),
    [loadAvailability],
  );

  const goTo = (next: number) => {
    setStep(next);
    setSubmitError(null);
    if (next === 1 && service) void refreshSchedule(service, policy?.maxAdvanceDays ?? 30);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleNext = async () => {
    const fields = STEP_FIELDS[step];
    if (fields) {
      const ok = await form.trigger(fields, { shouldFocus: true });
      if (!ok) return;
    }
    if (step === 2 && policy) {
      const age = ageFromDateOfBirth(form.getValues("client.date_of_birth"));
      if (age !== null && age < policy.minClientAge) return; // message shown in IdentityStep
    }
    goTo(Math.min(step + 1, STEPS.length - 1));
  };

  const onSubmit = async (values: IntakeFormValues) => {
    if (!service || !slot) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.id,
          startAt: slot.startAt,
          client: values.client,
          intake: { categories: values.categories, screening: values.screening, consents: values.consents },
          website: honeypot,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (body.code === "SLOT_TAKEN" || body.code === "SLOT_BLOCKED" || body.code === "SLOT_TOO_SOON") {
          setSlot(null);
          goTo(1);
        }
        throw new Error(body.error ?? "Gagal membuat booking. Silakan coba lagi.");
      }
      const booking = body as BookingResult;
      setResult(booking);
      form.reset(DEFAULT_VALUES); // clear sensitive answers from memory once saved
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      if (booking.whatsappUrl) {
        // Best effort: may be blocked as a popup; the button on the next screen is the fallback.
        window.open(booking.whatsappUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) return <BookingDone result={result} paymentExpiryMinutes={policy?.paymentExpiryMinutes} />;

  const progress = ((step + 1) / STEPS.length) * 100;
  const canContinue = (step === 0 && service !== null) || (step === 1 && slot !== null) || step >= 2;

  return (
    <div ref={topRef} className="scroll-mt-24 space-y-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="font-medium">
            Langkah {step + 1} dari {STEPS.length}
          </span>
          <span className="text-right text-muted-foreground">{STEPS[step]?.label}</span>
        </div>
        <Progress value={progress} aria-label={`Langkah ${step + 1} dari ${STEPS.length}`} />
      </div>

      {submitError && (
        <Alert variant="destructive">
          <AlertDescription>{submitError}</AlertDescription>
        </Alert>
      )}

      {step === 0 && (
        <ServiceStep
          services={services}
          error={loadError}
          selectedId={service?.id ?? null}
          onSelect={(svc) => {
            if (svc.id !== service?.id) {
              setDate("");
              setSlot(null);
            }
            setService(svc);
          }}
        />
      )}

      {step === 1 && (
        <ScheduleStep
          days={days}
          loading={daysLoading}
          error={daysError}
          date={date}
          slot={slot}
          onDateSelect={(d) => {
            setDate(d);
            setSlot(null);
          }}
          onSlotSelect={setSlot}
          onRetry={() => service && void loadAvailability(service, policy?.maxAdvanceDays ?? 30)}
        />
      )}

      <Form {...form}>
        <form onSubmit={(e) => void form.handleSubmit(onSubmit)(e)} noValidate className="space-y-6">
          {/* Honeypot for bots; hidden from people and assistive tech. */}
          <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Website
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </label>
          </div>

          {step === 2 && <IdentityStep form={form} policy={policy} />}
          {step === 3 && <NeedsStep form={form} />}
          {step === 4 && <ScreeningStep form={form} />}
          {step === 5 && service && slot && <ReviewStep form={form} service={service} slot={slot} />}

          <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-5">
            <Button type="button" variant="ghost" disabled={step === 0 || submitting} onClick={() => goTo(step - 1)}>
              <ChevronLeft className="size-4" />
              Kembali
            </Button>
            {step < STEPS.length - 1 ? (
              <Button type="button" disabled={!canContinue} onClick={handleNext}>
                Lanjutkan
                <ChevronRight className="size-4" />
              </Button>
            ) : (
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <MessageCircle className="size-4" />
                    Kirim & Lanjut ke WhatsApp
                  </>
                )}
              </Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}

type FormApi = ReturnType<typeof useForm<IntakeFormInput, unknown, IntakeFormValues>>;

// ---------------------------------------------------------------------------
// Step 0 — service
// ---------------------------------------------------------------------------
function ServiceStep({
  services,
  error,
  selectedId,
  onSelect,
}: {
  services: Service[] | null;
  error: string | null;
  selectedId: string | null;
  onSelect: (service: Service) => void;
}) {
  return (
    <section className="space-y-4" aria-labelledby="step-service">
      <h2 id="step-service" className="text-lg font-semibold">
        Pilih layanan
      </h2>

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Layanan belum bisa dimuat</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : services === null ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      ) : services.length === 0 ? (
        <p className="text-sm text-muted-foreground">Belum ada layanan yang aktif saat ini.</p>
      ) : (
        <div role="radiogroup" className="grid gap-4 sm:grid-cols-2">
          {services.map((svc) => {
            const selected = selectedId === svc.id;
            return (
              <button
                key={svc.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onSelect(svc)}
                className={cn(
                  "rounded-2xl border bg-card p-5 text-left transition-colors outline-none hover:border-sage-400 focus-visible:ring-[3px] focus-visible:ring-ring/40",
                  selected && "border-primary bg-sage-50 ring-2 ring-primary/20",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <Badge variant={svc.type}>{svc.type === "online" ? "Online" : "Offline"}</Badge>
                  {svc.type === "online" ? (
                    <Video className="size-5 text-dusty-600" aria-hidden />
                  ) : (
                    <MapPin className="size-5 text-sage-600" aria-hidden />
                  )}
                </div>
                <h3 className="mt-3 font-semibold">{svc.name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{svc.short_description}</p>
                <p className="mt-4">
                  <span className="text-xl font-semibold">{formatRupiah(svc.price)}</span>
                  <span className="text-sm text-muted-foreground"> / {svc.duration_minutes} menit</span>
                </p>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Step 1 — schedule
// ---------------------------------------------------------------------------
function ScheduleStep({
  days,
  loading,
  error,
  date,
  slot,
  onDateSelect,
  onSlotSelect,
  onRetry,
}: {
  days: Record<string, Slot[]>;
  loading: boolean;
  error: string | null;
  date: string;
  slot: Slot | null;
  onDateSelect: (date: string) => void;
  onSlotSelect: (slot: Slot) => void;
  onRetry: () => void;
}) {
  const availableDates = Object.keys(days).sort();
  const selectedDate = date ? new Date(`${date}T00:00:00`) : undefined;
  const firstAvailable = availableDates[0] ? new Date(`${availableDates[0]}T00:00:00`) : new Date();
  const slots = date ? (days[date] ?? []) : [];

  return (
    <section className="space-y-5" aria-labelledby="step-schedule">
      <div>
        <h2 id="step-schedule" className="text-lg font-semibold">
          Pilih tanggal dan jam
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Semua waktu dalam WIB. Hanya slot yang masih kosong yang ditampilkan.</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-wrap items-center gap-3">
            {error}
            <Button type="button" size="sm" variant="outline" onClick={onRetry}>
              Coba lagi
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-[1fr_1fr]">
        <Card>
          <CardContent className="p-4">
            {loading && availableDates.length === 0 ? (
              <Skeleton className="h-72 w-full rounded-xl" />
            ) : (
              <Calendar
                mode="single"
                selected={selectedDate}
                defaultMonth={selectedDate ?? firstAvailable}
                disabled={(d) => !days[format(d, "yyyy-MM-dd")]}
                onSelect={(d) => d && onDateSelect(format(d, "yyyy-MM-dd"))}
              />
            )}
          </CardContent>
        </Card>

        <div>
          <Label className="mb-3 flex items-center gap-2">
            <Clock className="size-4 text-muted-foreground" aria-hidden />
            {date ? formatDateLong(date) : "Jam tersedia"}
          </Label>
          {loading ? (
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-10 rounded-full" />
              ))}
            </div>
          ) : !error && availableDates.length === 0 ? (
            <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              Belum ada jadwal kosong dalam periode booking. Silakan cek kembali nanti.
            </p>
          ) : !date ? (
            <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              Pilih tanggal yang tersedia di kalender.
            </p>
          ) : slots.length === 0 ? (
            <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              Tidak ada slot kosong pada tanggal ini.
            </p>
          ) : (
            <div role="radiogroup" aria-label="Jam tersedia" className="grid grid-cols-3 gap-2">
              {slots.map((s) => (
                <Button
                  key={s.startAt}
                  type="button"
                  role="radio"
                  aria-checked={slot?.startAt === s.startAt}
                  variant={slot?.startAt === s.startAt ? "default" : "outline"}
                  size="sm"
                  onClick={() => onSlotSelect(s)}
                >
                  {displayClock(s.time)}
                </Button>
              ))}
            </div>
          )}
          {slot && (
            <p className="mt-4 text-sm text-muted-foreground">
              Dipilih: <span className="font-medium text-foreground">{formatTimeWib(slot.startAt)}–{formatTimeWib(slot.endAt)} WIB</span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Step 2 — identity
// ---------------------------------------------------------------------------
function IdentityStep({ form, policy }: { form: FormApi; policy: Policy | null }) {
  const dob = form.watch("client.date_of_birth");
  const age = dob ? ageFromDateOfBirth(dob) : null;
  const underage = policy !== null && age !== null && age < policy.minClientAge;

  return (
    <section className="space-y-5" aria-labelledby="step-identity">
      <div>
        <h2 id="step-identity" className="text-lg font-semibold">
          Data diri
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Hanya data yang dibutuhkan untuk administrasi dan menghubungimu.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="client.full_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nama lengkap</FormLabel>
              <FormControl>
                <Input {...field} autoComplete="name" placeholder="Sesuai identitas" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="client.nickname"
          render={({ field }) => (
            <FormItem>
              <FormLabel optional>Nama panggilan</FormLabel>
              <FormControl>
                <Input {...field} autoComplete="nickname" placeholder="Bagaimana kamu ingin disapa" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="client.date_of_birth"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tanggal lahir</FormLabel>
              <FormControl>
                <Input {...field} type="date" max={todayWib()} autoComplete="bday" />
              </FormControl>
              <FormDescription>
                {age !== null ? `Usia: ${age} tahun` : "Digunakan untuk verifikasi batas usia layanan."}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="client.gender"
          render={({ field }) => (
            <FormItem>
              <FormLabel optional>Jenis kelamin</FormLabel>
              <RadioGroup value={field.value ?? ""} onValueChange={field.onChange} className="grid gap-2">
                {GENDER_OPTIONS.map((o) => (
                  <RadioCard key={o.value} value={o.value} id={`gender-${o.value}`} label={o.label} className="p-2.5" />
                ))}
              </RadioGroup>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      {underage && policy && (
        <Alert variant="warning">
          <AlertTitle>Batas usia layanan</AlertTitle>
          <AlertDescription>
            {policy.underagePolicy ||
              `Booking online diperuntukkan bagi klien berusia ${policy.minClientAge} tahun ke atas. Silakan hubungi psikolog terlebih dahulu.`}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="client.phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nomor WhatsApp</FormLabel>
              <FormControl>
                <Input {...field} type="tel" inputMode="tel" autoComplete="tel" placeholder="081234567890" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="client.email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input {...field} type="email" autoComplete="email" placeholder="nama@email.com" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="client.city"
          render={({ field }) => (
            <FormItem>
              <FormLabel optional>Domisili</FormLabel>
              <FormControl>
                <Input {...field} autoComplete="address-level2" placeholder="Kota" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="client.occupation"
          render={({ field }) => (
            <FormItem>
              <FormLabel optional>Pekerjaan / status pendidikan</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Contoh: karyawan, mahasiswa" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Step 3 — consultation categories
// ---------------------------------------------------------------------------
function NeedsStep({ form }: { form: FormApi }) {
  const selected = form.watch("categories.categories") ?? [];

  return (
    <section className="space-y-5" aria-labelledby="step-needs">
      <div>
        <h2 id="step-needs" className="text-lg font-semibold">
          Apa yang membuat kamu ingin melakukan konsultasi?
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Boleh pilih lebih dari satu. Pilihan ini bukan diagnosis.</p>
      </div>

      <FormField
        control={form.control}
        name="categories.categories"
        render={({ field }) => (
          <FormItem>
            <div className="grid gap-2 sm:grid-cols-2">
              {CONSULTATION_CATEGORIES.map((cat) => {
                const checked = field.value?.includes(cat) ?? false;
                const id = `cat-${cat.replace(/\W+/g, "-")}`;
                return (
                  <label
                    key={cat}
                    htmlFor={id}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-xl border bg-card p-3.5 transition-colors hover:border-sage-400",
                      checked && "border-primary bg-sage-50",
                    )}
                  >
                    <Checkbox
                      id={id}
                      checked={checked}
                      onCheckedChange={(v) => {
                        const current = field.value ?? [];
                        field.onChange(v === true ? [...current, cat] : current.filter((c) => c !== cat));
                      }}
                    />
                    <span className="text-sm">{cat}</span>
                  </label>
                );
              })}
            </div>
            <FormMessage />
          </FormItem>
        )}
      />

      {selected.includes("Lainnya") && (
        <FormField
          control={form.control}
          name="categories.other_category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Kategori lainnya</FormLabel>
              <FormControl>
                <Input {...field} maxLength={200} placeholder="Tuliskan singkat" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Step 4 — initial screening
// ---------------------------------------------------------------------------
function ScreeningStep({ form }: { form: FormApi }) {
  const story = form.watch("screening.initial_story") ?? "";
  const expectation = form.watch("screening.consultation_expectation") ?? "";

  return (
    <section className="space-y-6" aria-labelledby="step-screening">
      <div>
        <h2 id="step-screening" className="text-lg font-semibold">
          Screening awal
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Informasi yang kamu bagikan akan digunakan oleh psikolog untuk memahami gambaran awal kebutuhan konsultasimu dan
          mempersiapkan sesi. Kamu tidak perlu menceritakan hal yang belum nyaman untuk dibagikan. Informasi ini hanya dapat
          diakses oleh pihak yang berwenang sesuai{" "}
          <Link href="/kebijakan-privasi" target="_blank" className="text-primary underline underline-offset-2">
            kebijakan privasi
          </Link>
          .
        </p>
      </div>

      <FormField
        control={form.control}
        name="screening.initial_story"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Bisa ceritakan sedikit mengenai situasi atau permasalahan yang sedang kamu hadapi?</FormLabel>
            <FormControl>
              <Textarea
                {...field}
                rows={7}
                maxLength={3000}
                placeholder="Kamu bisa mulai dari situasi yang terjadi, apa yang kamu rasakan, atau hal yang paling mengganggu pikiranmu. Ceritakan secukupnya sesuai kenyamananmu."
              />
            </FormControl>
            <FormDescription className="text-right">{story.length} / 3000 karakter</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="screening.problem_duration"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Sejak kapan kamu mulai mengalami situasi tersebut?</FormLabel>
            <RadioGroup value={field.value ?? ""} onValueChange={field.onChange} className="grid gap-2 sm:grid-cols-2">
              {PROBLEM_DURATIONS.map((o) => (
                <RadioCard key={o.value} value={o.value} id={`duration-${o.value}`} label={o.label} />
              ))}
            </RadioGroup>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="screening.daily_activity_impact"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Seberapa besar situasi tersebut memengaruhi aktivitas sehari-hari?</FormLabel>
            <RadioGroup value={field.value ?? ""} onValueChange={field.onChange} className="grid gap-2 sm:grid-cols-2">
              {DAILY_IMPACT_LEVELS.map((o) => (
                <RadioCard key={o.value} value={o.value} id={`impact-${o.value}`} label={o.label} />
              ))}
            </RadioGroup>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="screening.previous_consultation"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Apakah sebelumnya kamu pernah melakukan konsultasi dengan psikolog atau profesional kesehatan mental?
            </FormLabel>
            <RadioGroup value={field.value ?? ""} onValueChange={field.onChange} className="grid gap-2 sm:grid-cols-3">
              {PREVIOUS_CONSULTATION_OPTIONS.map((o) => (
                <RadioCard key={o.value} value={o.value} id={`prev-${o.value}`} label={o.label} />
              ))}
            </RadioGroup>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="screening.consultation_expectation"
        render={({ field }) => (
          <FormItem>
            <FormLabel optional>Apa yang ingin kamu dapatkan atau pahami melalui sesi konsultasi ini?</FormLabel>
            <FormControl>
              <Textarea {...field} rows={4} maxLength={1500} placeholder="Tuliskan harapanmu dari sesi ini" />
            </FormControl>
            <FormDescription className="text-right">{expectation.length} / 1500 karakter</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <Alert variant="info">
        <AlertDescription>
          Formulir ini tidak dipantau secara real-time dan bukan layanan darurat. Jika kamu atau orang lain dalam bahaya,
          hubungi 112 atau datang ke IGD rumah sakit terdekat.{" "}
          <Link href="/disclaimer-darurat" target="_blank" className="underline underline-offset-2">
            Info layanan darurat
          </Link>
        </AlertDescription>
      </Alert>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Step 5 — review & consent
// ---------------------------------------------------------------------------
const CONSENT_ITEMS: { name: FieldPath<IntakeFormInput>; label: React.ReactNode }[] = [
  {
    name: "consents.data_processing",
    label: "Saya menyetujui pemrosesan data pribadi saya untuk keperluan administrasi dan layanan konseling.",
  },
  {
    name: "consents.screening_use",
    label: "Saya menyetujui informasi screening digunakan oleh psikolog untuk mempersiapkan sesi konsultasi.",
  },
  {
    name: "consents.privacy_policy",
    label: (
      <>
        Saya telah membaca dan menyetujui{" "}
        <Link href="/kebijakan-privasi" target="_blank" className="text-primary underline underline-offset-2">
          Kebijakan Privasi
        </Link>
        .
      </>
    ),
  },
  {
    name: "consents.terms",
    label: (
      <>
        Saya menyetujui{" "}
        <Link href="/syarat-dan-ketentuan" target="_blank" className="text-primary underline underline-offset-2">
          Syarat dan Ketentuan
        </Link>
        .
      </>
    ),
  },
  {
    name: "consents.cancellation_policy",
    label: (
      <>
        Saya menyetujui{" "}
        <Link href="/kebijakan-pembatalan" target="_blank" className="text-primary underline underline-offset-2">
          Kebijakan Pembatalan dan Reschedule
        </Link>
        .
      </>
    ),
  },
];

function labelOf(options: readonly { value: string; label: string }[], value: string | undefined) {
  return options.find((o) => o.value === value)?.label ?? "-";
}

function ReviewStep({ form, service, slot }: { form: FormApi; service: Service; slot: Slot }) {
  const v = form.getValues();
  const categories = (v.categories.categories ?? []).map((c) =>
    c === "Lainnya" && v.categories.other_category ? `Lainnya: ${v.categories.other_category}` : c,
  );

  return (
    <section className="space-y-6" aria-labelledby="step-review">
      <h2 id="step-review" className="text-lg font-semibold">
        Periksa kembali sebelum mengirim
      </h2>

      <Card>
        <CardContent className="p-0">
          <dl className="divide-y divide-border/60">
          <ReviewRow label="Layanan" value={service.name} />
          <ReviewRow
            label="Jadwal"
            value={`${formatDateLong(slot.startAt)}, ${formatTimeWib(slot.startAt)}–${formatTimeWib(slot.endAt)} WIB`}
          />
          <ReviewRow label="Biaya" value={formatRupiah(service.price)} strong />
          <ReviewRow label="Nama" value={v.client.full_name} />
          <ReviewRow label="Kontak" value={`${v.client.phone} · ${v.client.email}`} />
          <ReviewRow label="Kategori" value={categories.join(", ")} />
          <ReviewRow label="Sejak kapan" value={labelOf(PROBLEM_DURATIONS, v.screening.problem_duration)} />
          <ReviewRow label="Pengaruh ke aktivitas" value={labelOf(DAILY_IMPACT_LEVELS, v.screening.daily_activity_impact)} />
          <ReviewRow label="Gambaran situasi" value={v.screening.initial_story} multiline />
          {v.screening.consultation_expectation ? (
            <ReviewRow label="Harapan" value={v.screening.consultation_expectation} multiline />
          ) : null}
        </dl>
        </CardContent>
      </Card>

      <Alert variant="info">
        <MessageCircle aria-hidden />
        <AlertTitle>Pembayaran melalui WhatsApp</AlertTitle>
        <AlertDescription>
          Setelah kamu mengirim, slot ini akan ditahan sementara dan kamu diarahkan ke WhatsApp untuk mendapatkan informasi
          pembayaran. Pesan WhatsApp hanya berisi nomor booking, nama, layanan, jadwal, dan biaya, tanpa isi screening.
          Booking terkonfirmasi setelah pembayaran diverifikasi.
        </AlertDescription>
      </Alert>

      <fieldset className="space-y-3">
        <legend className="mb-1 font-medium">Persetujuan</legend>
        {CONSENT_ITEMS.map((item) => (
          <FormField
            key={item.name}
            control={form.control}
            name={item.name}
            render={({ field }) => (
              <FormItem>
                <div className="flex items-start gap-3">
                  <FormControl>
                    <Checkbox
                      checked={field.value === true}
                      onCheckedChange={(c) => field.onChange(c === true)}
                      onBlur={field.onBlur}
                      className="mt-0.5"
                    />
                  </FormControl>
                  <FormLabel className="text-sm leading-relaxed font-normal">{item.label}</FormLabel>
                </div>
                <FormMessage className="pl-8" />
              </FormItem>
            )}
          />
        ))}
      </fieldset>
    </section>
  );
}

function ReviewRow({
  label,
  value,
  strong,
  multiline,
}: {
  label: string;
  value: string;
  strong?: boolean;
  multiline?: boolean;
}) {
  return (
    <div className="grid gap-1 px-5 py-3 sm:grid-cols-[160px_1fr] sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "text-sm",
          strong && "font-semibold",
          multiline && "line-clamp-6 whitespace-pre-line break-words text-muted-foreground",
        )}
      >
        {value || "-"}
      </dd>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Done — hand over to WhatsApp
// ---------------------------------------------------------------------------
function BookingDone({ result, paymentExpiryMinutes }: { result: BookingResult; paymentExpiryMinutes?: number }) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <CheckCircle2 className="mx-auto size-12 text-sage-600" aria-hidden />
        <h2 className="mt-4 font-serif text-2xl">Booking kamu sudah kami terima</h2>
        <p className="mt-2 text-muted-foreground">Satu langkah lagi: selesaikan pembayaran melalui WhatsApp.</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <dl className="divide-y divide-border/60">
          <ReviewRow label="No. booking" value={result.bookingNumber} strong />
          <ReviewRow label="Layanan" value={result.serviceName} />
          <ReviewRow
            label="Jadwal"
            value={`${formatDateLong(result.startAt)}, ${formatTimeWib(result.startAt)}–${formatTimeWib(result.endAt)} WIB`}
          />
          <ReviewRow label="Biaya" value={formatRupiah(result.amount)} strong />
        </dl>
        </CardContent>
      </Card>

      <Alert variant="warning">
        <Clock aria-hidden />
        <AlertTitle>Slot ditahan sampai {formatTimeWib(result.holdExpiresAt)} WIB</AlertTitle>
        <AlertDescription>
          {paymentExpiryMinutes ? `Slot ditahan selama ${paymentExpiryMinutes} menit. ` : ""}
          Jika pembayaran belum dikonfirmasi sampai batas waktu, slot bisa dilepas dan dipilih orang lain.
        </AlertDescription>
      </Alert>

      {result.whatsappUrl ? (
        <div className="space-y-3 text-center">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <a href={result.whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-5" />
              Lanjut ke WhatsApp untuk Pembayaran
            </a>
          </Button>
          <p className="text-sm text-muted-foreground">
            Pesan sudah terisi otomatis dengan nomor booking. Kamu cukup menekan kirim.
          </p>
        </div>
      ) : (
        <Alert variant="destructive">
          <AlertTitle>Nomor WhatsApp pembayaran belum diatur</AlertTitle>
          <AlertDescription>
            Simpan nomor booking <strong>{result.bookingNumber}</strong>. Psikolog akan menghubungimu melalui nomor WhatsApp
            atau email yang kamu isi.
          </AlertDescription>
        </Alert>
      )}

      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
        Jawaban screening tersimpan di sistem dan hanya dapat dibaca oleh psikolog. Jangan kirim isi ceritamu lewat WhatsApp.
      </p>

      <div className="text-center">
        <Button asChild variant="ghost">
          <Link href="/">
            <CalendarDays className="size-4" />
            Kembali ke beranda
          </Link>
        </Button>
      </div>
    </div>
  );
}
