"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type FieldPath } from "react-hook-form";
import { ArrowUpRight, Check, CheckCircle2, ChevronLeft, ChevronRight, LoaderCircle, MessageCircle, ShieldCheck } from "lucide-react";

import { cn, formatRupiah } from "@/lib/utils";
import { ageFromDateOfBirth, todayWib } from "@/lib/datetime";
import {
  AREA_OPTIONS,
  DELIVERY_LABEL,
  DELIVERY_TONE,
  RELATIONSHIP_OPTIONS,
  TIME_PREFERENCES,
  labelFrom,
  type CatalogService,
} from "@/lib/services/catalog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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

type Policy = { minClientAge: number; underagePolicy: string };

type RequestResult = {
  requestNumber: string;
  serviceName: string;
  addons: { name: string; price: number }[];
  amount: number;
  whatsappUrl: string | null;
};

const STEPS = [
  { label: "Pilih layanan", emoji: "🌿" },
  { label: "Data diri", emoji: "🪪" },
  { label: "Cerita kamu", emoji: "💭" },
  { label: "Cek & kirim", emoji: "✨" },
] as const;

const STEP_FIELDS: Partial<Record<number, FieldPath<IntakeFormInput>[]>> = {
  0: ["request.relationship_status", "request.preferred_area", "request.preferred_times", "request.preferred_note"],
  1: [
    "client.full_name",
    "client.nickname",
    "client.date_of_birth",
    "client.gender",
    "client.phone",
    "client.email",
    "client.city",
    "client.occupation",
  ],
  2: [
    "categories.categories",
    "categories.other_category",
    "screening.initial_story",
    "screening.problem_duration",
    "screening.daily_activity_impact",
    "screening.previous_consultation",
    "screening.consultation_expectation",
  ],
};

const DEFAULT_VALUES: IntakeFormInput = {
  request: { addon_codes: [], preferred_times: [], preferred_note: "" },
  client: { full_name: "", nickname: "", date_of_birth: "", gender: "", phone: "", email: "", city: "", occupation: "" },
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
  consents: { data_processing: false, screening_use: false, privacy_policy: false, terms: false, cancellation_policy: false },
};

type FormApi = ReturnType<typeof useForm<IntakeFormInput, unknown, IntakeFormValues>>;

function needsRelationship(s: CatalogService | null) {
  return !!s?.addons.some((a) => a.eligibleRelationshipStatus?.length);
}
function isInPerson(s: CatalogService | null) {
  return s?.delivery === "offline" || s?.delivery === "flexible";
}

// ---------------------------------------------------------------------------
export function BookingFlow({ initialServiceSlug }: { initialServiceSlug?: string }) {
  const [step, setStep] = React.useState(0);
  const [services, setServices] = React.useState<CatalogService[] | null>(null);
  const [policy, setPolicy] = React.useState<Policy | null>(null);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [service, setService] = React.useState<CatalogService | null>(null);
  const [stepError, setStepError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<RequestResult | null>(null);
  const [honeypot, setHoneypot] = React.useState("");
  const topRef = React.useRef<HTMLDivElement>(null);

  const form = useForm<IntakeFormInput, unknown, IntakeFormValues>({
    resolver: zodResolver(intakeFormSchema),
    defaultValues: DEFAULT_VALUES,
    mode: "onTouched",
  });

  React.useEffect(() => {
    let cancelled = false;
    fetch("/api/services")
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error ?? "Gagal memuat layanan.");
        return body as { services: CatalogService[]; policy: Policy };
      })
      .then((body) => {
        if (cancelled) return;
        const counseling = body.services.filter((s) => s.requestFlow === "counseling");
        setServices(body.services);
        setPolicy(body.policy);
        const pre = counseling.find((s) => s.slug === initialServiceSlug);
        if (pre) setService(pre);
      })
      .catch((err: unknown) => {
        if (!cancelled) setLoadError(err instanceof Error ? err.message : "Gagal memuat layanan.");
      });
    return () => {
      cancelled = true;
    };
  }, [initialServiceSlug]);

  const selectService = (s: CatalogService) => {
    setService(s);
    setStepError(null);
    // Reset options that belong to another service.
    form.setValue("request.addon_codes", []);
    if (!needsRelationship(s)) form.setValue("request.relationship_status", undefined);
    if (!isInPerson(s)) form.setValue("request.preferred_area", undefined);
  };

  const goTo = (next: number) => {
    setStep(next);
    setSubmitError(null);
    setStepError(null);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleNext = async () => {
    if (step === 0) {
      if (!service) return setStepError("Pilih salah satu layanan dulu, ya.");
      if (needsRelationship(service) && !form.getValues("request.relationship_status"))
        return setStepError("Pilih status hubungan kalian dulu, ya.");
      if (isInPerson(service) && !form.getValues("request.preferred_area"))
        return setStepError("Pilih area konseling tatap muka dulu, ya.");
    }
    const fields = STEP_FIELDS[step];
    if (fields && !(await form.trigger(fields, { shouldFocus: true }))) return;
    if (step === 1 && policy) {
      const age = ageFromDateOfBirth(form.getValues("client.date_of_birth"));
      if (age !== null && age < policy.minClientAge) return;
    }
    goTo(Math.min(step + 1, STEPS.length - 1));
  };

  const onSubmit = async (values: IntakeFormValues) => {
    if (!service) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.id,
          request: values.request,
          client: values.client,
          intake: { categories: values.categories, screening: values.screening, consents: values.consents },
          website: honeypot,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "Gagal mengirim formulir. Silakan coba lagi.");
      const r = body as RequestResult;
      setResult(r);
      form.reset(DEFAULT_VALUES); // drop sensitive answers from memory once saved
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      if (r.whatsappUrl) window.open(r.whatsappUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) return <RequestDone result={result} />;

  return (
    <div ref={topRef} className="scroll-mt-24 space-y-6">
      <ol className="grid grid-cols-4 gap-2" aria-label="Langkah pendaftaran">
        {STEPS.map((s, i) => (
          <li key={s.label} aria-current={i === step ? "step" : undefined} className="space-y-1.5">
            <div className={cn("h-1.5 rounded-full transition-colors", i <= step ? "bg-primary" : "bg-muted")} />
            <p className={cn("hidden text-xs sm:block", i === step ? "font-semibold text-foreground" : "text-muted-foreground")}>
              {s.label}
            </p>
          </li>
        ))}
      </ol>
      <p className="text-sm font-medium sm:hidden">
        {STEPS[step]?.emoji} Langkah {step + 1}/{STEPS.length}: {STEPS[step]?.label}
      </p>

      {submitError && (
        <Alert variant="destructive">
          <AlertDescription>{submitError}</AlertDescription>
        </Alert>
      )}

      <Form {...form}>
        <form onSubmit={(e) => void form.handleSubmit(onSubmit)(e)} noValidate className="space-y-6">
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

          {step === 0 && (
            <ServiceStep
              form={form}
              services={services}
              error={loadError}
              selected={service}
              onSelect={selectService}
            />
          )}
          {step === 1 && <IdentityStep form={form} policy={policy} />}
          {step === 2 && <StoryStep form={form} />}
          {step === 3 && service && <ReviewStep form={form} service={service} />}

          {stepError && <p role="alert" className="text-sm font-medium text-destructive">{stepError}</p>}

          <div className="sticky bottom-0 -mx-5 flex items-center justify-between gap-3 border-t border-border/60 bg-background/95 px-5 py-4 backdrop-blur sm:static sm:mx-0 sm:bg-transparent sm:px-0 sm:backdrop-blur-none">
            <Button type="button" variant="ghost" disabled={step === 0 || submitting} onClick={() => goTo(step - 1)}>
              <ChevronLeft className="size-4" />
              Kembali
            </Button>
            {step < STEPS.length - 1 ? (
              <Button type="button" onClick={handleNext}>
                Lanjut
                <ChevronRight className="size-4" />
              </Button>
            ) : (
              <Button type="submit" disabled={submitting}>
                {submitting ? <LoaderCircle className="size-4 animate-spin" /> : <MessageCircle className="size-4" />}
                {submitting ? "Mengirim..." : "Kirim & lanjut ke WhatsApp"}
              </Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step 0 — service + service-specific options
// ---------------------------------------------------------------------------
function ServiceStep({
  form,
  services,
  error,
  selected,
  onSelect,
}: {
  form: FormApi;
  services: CatalogService[] | null;
  error: string | null;
  selected: CatalogService | null;
  onSelect: (s: CatalogService) => void;
}) {
  const addonCodes = form.watch("request.addon_codes") ?? [];
  const relationship = form.watch("request.relationship_status");
  const total = selected
    ? selected.price + selected.addons.filter((a) => addonCodes.includes(a.code)).reduce((n, a) => n + a.price, 0)
    : 0;

  return (
    <section className="space-y-6" aria-labelledby="step-service">
      <div>
        <h2 id="step-service" className="font-serif text-2xl font-bold">
          Mau konsultasi lewat apa?
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Pilih yang paling nyaman buat kamu. Jadwalnya nanti diatur bareng lewat WhatsApp.</p>
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Layanan belum bisa dimuat</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : services === null ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-3xl" />
          ))}
        </div>
      ) : (
        <div role="radiogroup" aria-label="Layanan" className="grid gap-3 sm:grid-cols-2">
          {services.map((s) =>
            s.requestFlow === "seminar" ? (
              <Link
                key={s.id}
                href="/seminar"
                className="group flex flex-col justify-between rounded-3xl border border-dashed bg-card p-5 transition-colors hover:border-foreground/40"
              >
                <span>
                  <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", DELIVERY_TONE[s.delivery])}>
                    Sekolah & komunitas
                  </span>
                  <span className="mt-3 block font-semibold">{s.name}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{s.shortDescription}</span>
                </span>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  Ajukan seminar <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ) : (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={selected?.id === s.id}
                onClick={() => onSelect(s)}
                className={cn(
                  "relative rounded-3xl border bg-card p-5 text-left transition-all outline-none hover:-translate-y-0.5 hover:border-foreground/40 focus-visible:ring-[3px] focus-visible:ring-ring/40",
                  selected?.id === s.id && "border-foreground bg-mint-50 shadow-[var(--shadow-pop)]",
                )}
              >
                {selected?.id === s.id && (
                  <span className="absolute top-4 right-4 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-4" aria-hidden />
                  </span>
                )}
                <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", DELIVERY_TONE[s.delivery])}>
                  {DELIVERY_LABEL[s.delivery]}
                </span>
                <span className="mt-3 block pr-8 font-semibold">{s.name}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{s.shortDescription}</span>
                <span className="mt-4 block">
                  <span className="text-lg font-bold">{formatRupiah(s.price)}</span>
                  <span className="text-sm text-muted-foreground"> {s.priceUnit}</span>
                </span>
              </button>
            ),
          )}
        </div>
      )}

      {selected && selected.highlights.length > 0 && (
        <Card className="rounded-3xl">
          <CardContent className="p-5">
            <p className="text-sm font-semibold">Alur {selected.name.toLowerCase()}</p>
            <ol className="mt-3 space-y-2">
              {selected.highlights.map((h, i) => (
                <li key={h} className="flex gap-3 text-sm">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-peach-100 text-xs font-bold text-peach-800">
                    {i + 1}
                  </span>
                  {h}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}

      {needsRelationship(selected) && (
        <FormField
          control={form.control}
          name="request.relationship_status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status hubungan kalian</FormLabel>
              <RadioGroup
                value={field.value ?? ""}
                onValueChange={(v) => {
                  field.onChange(v);
                  // Drop add-ons the couple is no longer eligible for.
                  const eligible = selected?.addons
                    .filter((a) => !a.eligibleRelationshipStatus || a.eligibleRelationshipStatus.includes(v))
                    .map((a) => a.code);
                  form.setValue(
                    "request.addon_codes",
                    (form.getValues("request.addon_codes") ?? []).filter((c) => eligible?.includes(c)),
                  );
                }}
                className="grid gap-2 sm:grid-cols-3"
              >
                {RELATIONSHIP_OPTIONS.map((o) => (
                  <RadioCard key={o.value} value={o.value} id={`rel-${o.value}`} label={o.label} />
                ))}
              </RadioGroup>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {selected && selected.addons.length > 0 && (
        <FormField
          control={form.control}
          name="request.addon_codes"
          render={({ field }) => (
            <FormItem>
              <FormLabel optional>Tambahan</FormLabel>
              <div className="space-y-2">
                {selected.addons.map((a) => {
                  const eligible =
                    !a.eligibleRelationshipStatus || (!!relationship && a.eligibleRelationshipStatus.includes(relationship));
                  const checked = field.value?.includes(a.code) ?? false;
                  const id = `addon-${a.code}`;
                  return (
                    <label
                      key={a.code}
                      htmlFor={id}
                      className={cn(
                        "flex items-start gap-3 rounded-2xl border bg-card p-4",
                        eligible ? "cursor-pointer hover:border-foreground/40" : "opacity-60",
                        checked && "border-foreground bg-lilac-50",
                      )}
                    >
                      <Checkbox
                        id={id}
                        disabled={!eligible}
                        checked={checked}
                        onCheckedChange={(v) => {
                          const cur = field.value ?? [];
                          field.onChange(v === true ? [...cur, a.code] : cur.filter((c) => c !== a.code));
                        }}
                        className="mt-0.5"
                      />
                      <span className="grid gap-1">
                        <span className="text-sm font-semibold">
                          {a.name} · +{formatRupiah(a.price)}
                        </span>
                        <span className="text-sm text-muted-foreground">{a.description}</span>
                        {a.eligibilityNote && <span className="text-xs font-medium text-peach-800">{a.eligibilityNote}</span>}
                      </span>
                    </label>
                  );
                })}
              </div>
            </FormItem>
          )}
        />
      )}

      {isInPerson(selected) && (
        <FormField
          control={form.control}
          name="request.preferred_area"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Area konseling tatap muka</FormLabel>
              <FormDescription>Belum ada kantor tetap, jadi lokasi bisa didiskusikan supaya kamu tetap nyaman.</FormDescription>
              <RadioGroup value={field.value ?? ""} onValueChange={field.onChange} className="grid gap-2 sm:grid-cols-3">
                {AREA_OPTIONS.map((o) => (
                  <RadioCard key={o.value} value={o.value} id={`area-${o.value}`} label={o.label} />
                ))}
              </RadioGroup>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {selected && (
        <>
          <FormField
            control={form.control}
            name="request.preferred_times"
            render={({ field }) => (
              <FormItem>
                <FormLabel optional>Biasanya kamu bisa kapan?</FormLabel>
                <div className="flex flex-wrap gap-2">
                  {TIME_PREFERENCES.map((t) => {
                    const on = field.value?.includes(t) ?? false;
                    return (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          const cur = field.value ?? [];
                          field.onChange(on ? cur.filter((x) => x !== t) : [...cur, t]);
                        }}
                        className={cn(
                          "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                          on ? "border-foreground bg-butter-100 text-butter-800" : "bg-card hover:border-foreground/40",
                        )}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
                <FormDescription>Hanya sebagai gambaran. Jadwal pasti dikonfirmasi lewat WhatsApp.</FormDescription>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="request.preferred_note"
            render={({ field }) => (
              <FormItem>
                <FormLabel optional>Catatan jadwal</FormLabel>
                <FormControl>
                  <Input {...field} maxLength={300} placeholder="Contoh: Sabtu siang atau malam setelah jam 7" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex items-center justify-between rounded-2xl bg-mint-50 px-5 py-4">
            <span className="text-sm text-muted-foreground">Estimasi biaya</span>
            <span className="text-lg font-bold">{formatRupiah(total)}</span>
          </div>
        </>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Step 1 — identity
// ---------------------------------------------------------------------------
function IdentityStep({ form, policy }: { form: FormApi; policy: Policy | null }) {
  const dob = form.watch("client.date_of_birth");
  const age = dob ? ageFromDateOfBirth(dob) : null;
  const underage = policy !== null && age !== null && age < policy.minClientAge;

  return (
    <section className="space-y-5" aria-labelledby="step-identity">
      <div>
        <h2 id="step-identity" className="font-serif text-2xl font-bold">
          Kenalan dulu, yuk
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Cuma data yang dibutuhkan untuk administrasi dan menghubungimu.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField form={form} name="client.full_name" label="Nama lengkap" placeholder="Sesuai identitas" autoComplete="name" />
        <TextField form={form} name="client.nickname" label="Nama panggilan" placeholder="Mau dipanggil apa?" optional autoComplete="nickname" />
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
              <FormDescription>{age !== null ? `Usia: ${age} tahun` : "Untuk verifikasi batas usia layanan."}</FormDescription>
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
            </FormItem>
          )}
        />
      </div>

      {underage && policy && (
        <Alert variant="warning">
          <AlertTitle>Batas usia layanan</AlertTitle>
          <AlertDescription>
            {policy.underagePolicy ||
              `Pendaftaran online untuk usia ${policy.minClientAge} tahun ke atas. Silakan hubungi psikolog terlebih dahulu.`}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField form={form} name="client.phone" label="Nomor WhatsApp" placeholder="081234567890" type="tel" autoComplete="tel" />
        <TextField form={form} name="client.email" label="Email" placeholder="nama@email.com" type="email" autoComplete="email" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField form={form} name="client.city" label="Domisili" placeholder="Kota" optional autoComplete="address-level2" />
        <TextField form={form} name="client.occupation" label="Pekerjaan / status pendidikan" placeholder="Contoh: mahasiswa" optional />
      </div>
    </section>
  );
}

function TextField({
  form,
  name,
  label,
  placeholder,
  optional,
  type = "text",
  autoComplete,
}: {
  form: FormApi;
  name: "client.full_name" | "client.nickname" | "client.phone" | "client.email" | "client.city" | "client.occupation";
  label: string;
  placeholder: string;
  optional?: boolean;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel optional={optional}>{label}</FormLabel>
          <FormControl>
            <Input {...field} value={field.value ?? ""} type={type} autoComplete={autoComplete} placeholder={placeholder} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

// ---------------------------------------------------------------------------
// Step 2 — concerns & screening
// ---------------------------------------------------------------------------
function StoryStep({ form }: { form: FormApi }) {
  const selected = form.watch("categories.categories") ?? [];
  const story = form.watch("screening.initial_story") ?? "";
  const expectation = form.watch("screening.consultation_expectation") ?? "";

  return (
    <section className="space-y-6" aria-labelledby="step-story">
      <div>
        <h2 id="step-story" className="font-serif text-2xl font-bold">
          Ceritakan secukupnya
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Jawabanmu membantu psikolog memahami gambaran awal sebelum sesi. Kamu nggak perlu menceritakan hal yang belum
          nyaman dibagikan. Jawaban ini hanya dibaca psikolog dan tidak dikirim lewat WhatsApp.{" "}
          <Link href="/kebijakan-privasi" target="_blank" className="text-primary underline underline-offset-2">
            Kebijakan privasi
          </Link>
        </p>
      </div>

      <FormField
        control={form.control}
        name="categories.categories"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Apa yang membuat kamu ingin konsultasi?</FormLabel>
            <FormDescription>Boleh pilih lebih dari satu. Pilihan ini bukan diagnosis.</FormDescription>
            <div className="flex flex-wrap gap-2">
              {CONSULTATION_CATEGORIES.map((cat) => {
                const on = field.value?.includes(cat) ?? false;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      const cur = field.value ?? [];
                      field.onChange(on ? cur.filter((c) => c !== cat) : [...cur, cat]);
                    }}
                    className={cn(
                      "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                      on ? "border-foreground bg-lilac-100 text-lilac-800" : "bg-card hover:border-foreground/40",
                    )}
                  >
                    {on ? "✓ " : ""}
                    {cat}
                  </button>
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

      <FormField
        control={form.control}
        name="screening.initial_story"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Bisa ceritakan sedikit situasi atau permasalahan yang sedang kamu hadapi?</FormLabel>
            <FormControl>
              <Textarea
                {...field}
                rows={7}
                maxLength={3000}
                placeholder="Kamu bisa mulai dari situasi yang terjadi, apa yang kamu rasakan, atau hal yang paling mengganggu pikiranmu."
              />
            </FormControl>
            <FormDescription className="text-right">{story.length} / 3000</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <ChoiceField form={form} name="screening.problem_duration" label="Sejak kapan kamu mengalami situasi ini?" options={PROBLEM_DURATIONS} />
      <ChoiceField
        form={form}
        name="screening.daily_activity_impact"
        label="Seberapa besar pengaruhnya ke aktivitas sehari-hari?"
        options={DAILY_IMPACT_LEVELS}
      />
      <ChoiceField
        form={form}
        name="screening.previous_consultation"
        label="Pernah konsultasi dengan psikolog atau profesional kesehatan mental sebelumnya?"
        options={PREVIOUS_CONSULTATION_OPTIONS}
      />

      <FormField
        control={form.control}
        name="screening.consultation_expectation"
        render={({ field }) => (
          <FormItem>
            <FormLabel optional>Apa yang ingin kamu dapatkan dari sesi ini?</FormLabel>
            <FormControl>
              <Textarea {...field} rows={3} maxLength={1500} placeholder="Tuliskan harapanmu" />
            </FormControl>
            <FormDescription className="text-right">{expectation.length} / 1500</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <Alert variant="info">
        <AlertDescription>
          Formulir ini tidak dipantau real-time dan bukan layanan darurat. Kalau kamu atau orang lain dalam bahaya, hubungi
          112 atau IGD terdekat.{" "}
          <Link href="/disclaimer-darurat" target="_blank" className="underline underline-offset-2">
            Info darurat
          </Link>
        </AlertDescription>
      </Alert>
    </section>
  );
}

function ChoiceField({
  form,
  name,
  label,
  options,
}: {
  form: FormApi;
  name: "screening.problem_duration" | "screening.daily_activity_impact" | "screening.previous_consultation";
  label: string;
  options: readonly { value: string; label: string }[];
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <RadioGroup value={field.value ?? ""} onValueChange={field.onChange} className="grid gap-2 sm:grid-cols-2">
            {options.map((o) => (
              <RadioCard key={o.value} value={o.value} id={`${name}-${o.value}`} label={o.label} />
            ))}
          </RadioGroup>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

// ---------------------------------------------------------------------------
// Step 3 — review & consent
// ---------------------------------------------------------------------------
const CONSENT_ITEMS: { name: FieldPath<IntakeFormInput>; label: React.ReactNode }[] = [
  { name: "consents.data_processing", label: "Saya setuju data pribadi saya diproses untuk administrasi dan layanan konseling." },
  { name: "consents.screening_use", label: "Saya setuju jawaban screening digunakan psikolog untuk mempersiapkan sesi." },
  {
    name: "consents.privacy_policy",
    label: (
      <>
        Saya sudah membaca dan menyetujui{" "}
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
          Kebijakan Pembatalan & Ganti Jadwal
        </Link>
        .
      </>
    ),
  },
];

function ReviewStep({ form, service }: { form: FormApi; service: CatalogService }) {
  const v = form.getValues();
  const addons = service.addons.filter((a) => v.request.addon_codes?.includes(a.code));
  const total = service.price + addons.reduce((n, a) => n + a.price, 0);
  const categories = (v.categories.categories ?? []).map((c) =>
    c === "Lainnya" && v.categories.other_category ? `Lainnya: ${v.categories.other_category}` : c,
  );

  return (
    <section className="space-y-6" aria-labelledby="step-review">
      <h2 id="step-review" className="font-serif text-2xl font-bold">
        Cek lagi sebelum dikirim
      </h2>

      <Card className="rounded-3xl">
        <CardContent className="p-0">
          <dl className="divide-y divide-border/60">
            <Row label="Layanan" value={service.name} />
            {addons.map((a) => (
              <Row key={a.code} label="Tambahan" value={`${a.name} (+${formatRupiah(a.price)})`} />
            ))}
            <Row label="Total biaya" value={formatRupiah(total)} strong />
            {v.request.relationship_status && (
              <Row label="Status hubungan" value={labelFrom(RELATIONSHIP_OPTIONS, v.request.relationship_status)} />
            )}
            {v.request.preferred_area && <Row label="Area" value={labelFrom(AREA_OPTIONS, v.request.preferred_area)} />}
            {(v.request.preferred_times?.length ?? 0) > 0 && (
              <Row label="Waktu diharapkan" value={(v.request.preferred_times ?? []).join(", ")} />
            )}
            <Row label="Nama" value={v.client.full_name} />
            <Row label="Kontak" value={`${v.client.phone} · ${v.client.email}`} />
            <Row label="Kebutuhan" value={categories.join(", ")} />
            <Row label="Cerita singkat" value={v.screening.initial_story} multiline />
          </dl>
        </CardContent>
      </Card>

      <Alert variant="info">
        <MessageCircle aria-hidden />
        <AlertTitle>Setelah ini lanjut ke WhatsApp</AlertTitle>
        <AlertDescription>
          Kamu akan diarahkan ke WhatsApp untuk mencocokkan jadwal dan info pembayaran. Pesannya hanya berisi nomor
          pendaftaran, nama, layanan, dan biaya. Ceritamu tetap aman di sistem.
        </AlertDescription>
      </Alert>

      <fieldset className="space-y-3">
        <legend className="mb-1 font-semibold">Persetujuan</legend>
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

function Row({ label, value, strong, multiline }: { label: string; value: string; strong?: boolean; multiline?: boolean }) {
  return (
    <div className="grid gap-1 px-5 py-3 sm:grid-cols-[150px_1fr] sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className={cn("text-sm break-words", strong && "font-bold", multiline && "line-clamp-5 whitespace-pre-line text-muted-foreground")}>
        {value || "-"}
      </dd>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Done
// ---------------------------------------------------------------------------
function RequestDone({ result }: { result: RequestResult }) {
  return (
    <div className="space-y-6 text-center">
      <div className="mx-auto flex size-16 animate-pop-in items-center justify-center rounded-full bg-mint-100">
        <CheckCircle2 className="size-9 text-mint-800" aria-hidden />
      </div>
      <div>
        <h2 className="font-serif text-3xl font-bold">Formulirmu sudah masuk 🌱</h2>
        <p className="mt-2 text-muted-foreground">Langkah terakhir: cocokkan jadwal dan pembayaran lewat WhatsApp.</p>
      </div>

      <Card className="rounded-3xl text-left">
        <CardContent className="p-0">
          <dl className="divide-y divide-border/60">
            <Row label="No. pendaftaran" value={result.requestNumber} strong />
            <Row label="Layanan" value={result.serviceName} />
            {result.addons.map((a) => (
              <Row key={a.name} label="Tambahan" value={a.name} />
            ))}
            <Row label="Total biaya" value={formatRupiah(result.amount)} strong />
          </dl>
        </CardContent>
      </Card>

      {result.whatsappUrl ? (
        <div className="space-y-2">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <a href={result.whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-5" />
              Lanjut ke WhatsApp
            </a>
          </Button>
          <p className="text-sm text-muted-foreground">Pesannya sudah terisi otomatis. Tinggal tekan kirim.</p>
        </div>
      ) : (
        <Alert variant="destructive" className="text-left">
          <AlertTitle>WhatsApp belum diatur</AlertTitle>
          <AlertDescription>
            Simpan nomor pendaftaran <strong>{result.requestNumber}</strong>. Psikolog akan menghubungimu lewat nomor atau
            email yang kamu isi.
          </AlertDescription>
        </Alert>
      )}

      <p className="mx-auto flex max-w-md items-start gap-2 text-left text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
        Jawaban screening tersimpan aman dan hanya dibaca psikolog. Nggak perlu mengirim ulang ceritamu lewat WhatsApp.
      </p>

      <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-center">
        <Button asChild variant="outline">
          <Link href="/ruang-jeda">Sambil menunggu, coba Ruang Jeda</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/">Kembali ke beranda</Link>
        </Button>
      </div>
    </div>
  );
}
