"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type FieldPath } from "react-hook-form";
import { ArrowUpRight, Check, CheckCircle2, ChevronLeft, ChevronRight, LoaderCircle, MessageCircle, ShieldCheck } from "lucide-react";

import { cn, formatRupiah } from "@/lib/utils";
import {
  AREA_OPTIONS,
  DELIVERY_LABEL,
  DELIVERY_TONE,
  RELATIONSHIP_OPTIONS,
  TIME_PREFERENCES,
  isRelationshipEligible,
  labelFrom,
  needsRelationshipStatus,
  type CatalogService,
} from "@/lib/services/catalog";
import { MARRIAGE_SERVICE_NOTE } from "@/lib/content/focus-areas";
import { siteConfig, whatsappLink } from "@/config/site";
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
  GENDER_OPTIONS,
  LAST_OCCURRENCES,
  MARITAL_STATUS_OPTIONS,
  PREVIOUS_CONSULTATION_OPTIONS,
  PROBLEM_DURATIONS,
  PROBLEM_FREQUENCIES,
  SCREENING_QUESTIONS,
  labelOf,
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
  { label: "Layanan" },
  { label: "Data diri" },
  { label: "Keluhan" },
  { label: "Riwayat & harapan" },
  { label: "Kirim" },
] as const;

const STEP_FIELDS: Partial<Record<number, FieldPath<IntakeFormInput>[]>> = {
  0: ["request.relationship_status", "request.preferred_area", "request.preferred_times", "request.preferred_note"],
  1: ["client.full_name", "client.gender", "client.age", "client.marital_status", "client.city", "client.phone"],
  2: [
    "categories.categories",
    "screening.initial_story",
    "screening.problem_duration",
    "screening.problem_frequency",
    "screening.last_occurrence",
  ],
  3: [
    "screening.problem_origin",
    "screening.coping_efforts",
    "screening.previous_consultation",
    "screening.previous_consultation_detail",
    "screening.consultation_expectation",
  ],
};

// Single-choice questions start unanswered on purpose.
const UNSET = undefined as never;

const DEFAULT_VALUES: IntakeFormInput = {
  request: { addon_codes: [], preferred_times: [], preferred_note: "" },
  client: { full_name: "", gender: UNSET, age: "", marital_status: UNSET, city: "", phone: "" },
  categories: { categories: [] },
  screening: {
    initial_story: "",
    problem_duration: UNSET,
    problem_frequency: UNSET,
    last_occurrence: UNSET,
    problem_origin: "",
    coping_efforts: "",
    previous_consultation: UNSET,
    previous_consultation_detail: "",
    consultation_expectation: "",
  },
  // Consents are NEVER pre-checked.
  consents: { data_processing: false, screening_use: false, privacy_policy: false, terms: false, cancellation_policy: false },
};

type FormApi = ReturnType<typeof useForm<IntakeFormInput, unknown, IntakeFormValues>>;

const needsRelationship = needsRelationshipStatus;
function isInPerson(s: CatalogService | null) {
  return s?.delivery === "offline" || s?.delivery === "flexible";
}

// ---------------------------------------------------------------------------
export function BookingFlow({ initialServiceSlug }: { initialServiceSlug?: string }) {
  const [step, setStep] = React.useState(0);
  const [services, setServices] = React.useState<CatalogService[] | null>(null);
  const [policy, setPolicy] = React.useState<Policy | null>(null);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [outdated, setOutdated] = React.useState(false);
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
        return body as { services: CatalogService[]; policy: Policy; outdated?: boolean };
      })
      .then((body) => {
        if (cancelled) return;
        const counseling = body.services.filter((s) => s.requestFlow === "counseling");
        setServices(body.services);
        setPolicy(body.policy);
        setOutdated(body.outdated === true);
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
      if (!service) return setStepError("Silakan pilih salah satu layanan terlebih dahulu.");
      const relationship = form.getValues("request.relationship_status");
      if (needsRelationship(service) && !relationship) return setStepError("Silakan pilih status pernikahan terlebih dahulu.");
      if (!isRelationshipEligible(service, relationship))
        return setStepError("Layanan ini belum tersedia untuk usia pernikahan lebih dari 2 tahun.");
      if (isInPerson(service) && !form.getValues("request.preferred_area"))
        return setStepError("Silakan pilih area konseling tatap muka terlebih dahulu.");
    }
    const fields = STEP_FIELDS[step];
    if (fields && !(await form.trigger(fields, { shouldFocus: true }))) return;
    if (step === 1 && policy) {
      const age = Number(form.getValues("client.age"));
      if (Number.isFinite(age) && age < policy.minClientAge) return;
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
      <ol className="grid grid-cols-5 gap-1.5 sm:gap-2" aria-label="Langkah pendaftaran">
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
        Langkah {step + 1} dari {STEPS.length}: {STEPS[step]?.label}
      </p>

      {outdated && (
        <Alert variant="warning">
          <AlertTitle>Formulir sedang diperbarui</AlertTitle>
          <AlertDescription>
            Untuk sementara formulir belum bisa dikirim. Silakan hubungi {siteConfig.callName} langsung lewat WhatsApp.
          </AlertDescription>
        </Alert>
      )}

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
          {step === 2 && <ConcernStep form={form} />}
          {step === 3 && <HistoryStep form={form} />}
          {step === 4 && service && <ReviewStep form={form} service={service} />}

          {stepError && <p role="alert" className="text-sm font-medium text-destructive">{stepError}</p>}

          <div className="sticky bottom-0 -mx-4 flex items-center justify-between gap-3 border-t border-border/60 bg-background/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:static sm:mx-0 sm:bg-transparent sm:px-0 sm:backdrop-blur-none">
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
        <h2 id="step-service" className="font-serif text-2xl font-semibold">
          Pilih layanan yang nyaman untukmu
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Jadwal akan disepakati bersama lewat WhatsApp setelah formulir terkirim.</p>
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
                className="group flex flex-col justify-between rounded-3xl border border-dashed bg-card p-5 transition-colors hover:border-primary/40"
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
                  "relative rounded-3xl border bg-card p-5 text-left transition-all outline-none hover:-translate-y-0.5 hover:border-primary/40 focus-visible:ring-[3px] focus-visible:ring-ring/40",
                  selected?.id === s.id && "border-primary bg-peach-50 shadow-pop",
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
              <FormLabel>Status pernikahan</FormLabel>
              <FormDescription>{MARRIAGE_SERVICE_NOTE}</FormDescription>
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
              {selected && relationship && !isRelationshipEligible(selected, relationship) && (
                <Alert variant="warning">
                  <AlertTitle>Belum tersedia untuk usia pernikahan lebih dari 2 tahun</AlertTitle>
                  <AlertDescription>
                    Untuk permasalahan rumah tangga, layanan ini saat ini khusus pasangan dengan usia pernikahan maksimal 2
                    tahun. Kamu tetap bisa berdiskusi dulu dengan{" "}
                    {whatsappLink() ? (
                      <a href={whatsappLink() ?? undefined} target="_blank" rel="noopener noreferrer" className="underline">
                        {siteConfig.callName} lewat WhatsApp
                      </a>
                    ) : (
                      siteConfig.callName
                    )}
                    , atau memilih konseling individual.
                  </AlertDescription>
                </Alert>
              )}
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
                        eligible ? "cursor-pointer hover:border-primary/40" : "opacity-60",
                        checked && "border-lilac-400 bg-lilac-50",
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
              <FormDescription>Lokasi disepakati bersama agar kamu tetap nyaman dan privasimu terjaga.</FormDescription>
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
                <FormLabel optional>Waktu yang biasanya cocok untukmu</FormLabel>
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
                          on ? "border-butter-400 bg-butter-100 text-butter-800" : "bg-card hover:border-primary/40",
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
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-peach-50 px-4 py-4 sm:px-5">
            <span className="text-sm text-muted-foreground">Estimasi biaya</span>
            <span className="text-lg font-bold">{formatRupiah(total)}</span>
          </div>
        </>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Step 1 — identity (fields requested by the psychologist)
// ---------------------------------------------------------------------------
function IdentityStep({ form, policy }: { form: FormApi; policy: Policy | null }) {
  const rawAge = form.watch("client.age");
  const age = rawAge === "" || rawAge === undefined ? null : Number(rawAge);
  const underage = policy !== null && age !== null && Number.isFinite(age) && age > 0 && age < policy.minClientAge;

  return (
    <section className="space-y-5" aria-labelledby="step-identity">
      <StepHeading id="step-identity" title="Sedikit tentang dirimu">
        Data ini membantu psikolog mengenalmu sebelum sesi. Hanya dibaca oleh psikolog.
      </StepHeading>

      <TextField form={form} name="client.full_name" label="Nama lengkap" placeholder="Nama lengkapmu" autoComplete="name" />

      <OptionField form={form} name="client.gender" label="Jenis kelamin" options={GENDER_OPTIONS} columns="grid-cols-2" />

      <div className="grid gap-5 sm:grid-cols-[140px_1fr]">
        <FormField
          control={form.control}
          name="client.age"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Usia</FormLabel>
              <FormControl>
                <Input
                  name={field.name}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  value={field.value === undefined || field.value === null ? "" : String(field.value)}
                  onChange={(e) => field.onChange(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))}
                  inputMode="numeric"
                  placeholder="Contoh: 24"
                  aria-describedby="age-unit"
                />
              </FormControl>
              <FormDescription id="age-unit">Dalam tahun</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <OptionField
          form={form}
          name="client.marital_status"
          label="Status perkawinan"
          options={MARITAL_STATUS_OPTIONS}
          columns="grid-cols-2"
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

      <TextField
        form={form}
        name="client.city"
        label="Domisili"
        placeholder="Contoh: Bekasi Selatan, Kota Bekasi"
        autoComplete="address-level2"
      />
      <TextField
        form={form}
        name="client.phone"
        label="Nomor WhatsApp"
        placeholder="081234567890"
        type="tel"
        autoComplete="tel"
        description="Untuk menyepakati jadwal dan pembayaran."
      />
    </section>
  );
}

function StepHeading({ id, title, children }: { id: string; title: string; children?: React.ReactNode }) {
  return (
    <div>
      <h2 id={id} className="font-serif text-2xl font-semibold">
        {title}
      </h2>
      {children && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{children}</p>}
    </div>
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
  description,
}: {
  form: FormApi;
  name: "client.full_name" | "client.phone" | "client.city";
  label: string;
  placeholder: string;
  optional?: boolean;
  type?: string;
  autoComplete?: string;
  description?: string;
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
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

type OptionName =
  | "client.gender"
  | "client.marital_status"
  | "screening.problem_duration"
  | "screening.problem_frequency"
  | "screening.last_occurrence"
  | "screening.previous_consultation";

/** Single-choice question rendered as tappable cards (easier than a dropdown on phones). */
function OptionField({
  form,
  name,
  label,
  options,
  columns = "sm:grid-cols-2",
}: {
  form: FormApi;
  name: OptionName;
  label: React.ReactNode;
  options: readonly { value: string; label: string }[];
  columns?: string;
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="leading-snug">{label}</FormLabel>
          <RadioGroup value={(field.value as string | undefined) ?? ""} onValueChange={field.onChange} className={cn("grid gap-2", columns)}>
            {options.map((o) => (
              <RadioCard key={o.value} value={o.value} id={`${name}-${o.value}`} label={o.label} className="p-3" />
            ))}
          </RadioGroup>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function LongAnswer({
  form,
  name,
  label,
  placeholder,
  max,
  rows = 4,
  optional,
}: {
  form: FormApi;
  name:
    | "screening.initial_story"
    | "screening.problem_origin"
    | "screening.coping_efforts"
    | "screening.previous_consultation_detail"
    | "screening.consultation_expectation";
  label: React.ReactNode;
  placeholder: string;
  max: number;
  rows?: number;
  optional?: boolean;
}) {
  const value = form.watch(name) ?? "";
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel optional={optional} className="leading-snug">
            {label}
          </FormLabel>
          <FormControl>
            <Textarea {...field} value={field.value ?? ""} rows={rows} maxLength={max} placeholder={placeholder} />
          </FormControl>
          <FormDescription className="text-right">
            {value.length} / {max}
          </FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function Numbered({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <span className="flex gap-2">
      <span className="font-serif text-primary">{n}.</span>
      <span>{children}</span>
    </span>
  );
}

// ---------------------------------------------------------------------------
// Step 2 — keluhan (questions 1-4)
// ---------------------------------------------------------------------------
function ConcernStep({ form }: { form: FormApi }) {
  return (
    <section className="space-y-6" aria-labelledby="step-concern">
      <StepHeading id="step-concern" title="Tentang yang sedang kamu alami">
        Ceritakan sebatas yang kamu nyaman. Jawabanmu hanya dibaca psikolog dan tidak dikirim lewat WhatsApp.{" "}
        <Link href="/kebijakan-privasi" target="_blank" className="text-primary underline underline-offset-2">
          Kebijakan privasi
        </Link>
      </StepHeading>

      <FormField
        control={form.control}
        name="categories.categories"
        render={({ field }) => (
          <FormItem>
            <FormLabel optional>Area yang paling dekat dengan yang kamu alami</FormLabel>
            <FormDescription>Boleh lebih dari satu, atau lewati saja bila belum yakin.</FormDescription>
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
                      "rounded-full border px-3.5 py-2 text-sm transition-colors",
                      on ? "border-lilac-400 bg-lilac-100 text-lilac-800" : "bg-card hover:border-primary/40",
                    )}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            <FormMessage />
          </FormItem>
        )}
      />

      <LongAnswer
        form={form}
        name="screening.initial_story"
        label={<Numbered n={1}>{SCREENING_QUESTIONS.initial_story}</Numbered>}
        placeholder="Kamu bisa mulai dari situasi yang terjadi, apa yang kamu rasakan, atau hal yang paling mengganggu pikiranmu."
        max={3000}
        rows={6}
      />
      <OptionField
        form={form}
        name="screening.problem_duration"
        label={<Numbered n={2}>{SCREENING_QUESTIONS.problem_duration}</Numbered>}
        options={PROBLEM_DURATIONS}
      />
      <OptionField
        form={form}
        name="screening.problem_frequency"
        label={<Numbered n={3}>{SCREENING_QUESTIONS.problem_frequency}</Numbered>}
        options={PROBLEM_FREQUENCIES}
      />
      <OptionField
        form={form}
        name="screening.last_occurrence"
        label={<Numbered n={4}>{SCREENING_QUESTIONS.last_occurrence}</Numbered>}
        options={LAST_OCCURRENCES}
      />
    </section>
  );
}

// ---------------------------------------------------------------------------
// Step 3 — riwayat & harapan (questions 5-8)
// ---------------------------------------------------------------------------
function HistoryStep({ form }: { form: FormApi }) {
  const previous = form.watch("screening.previous_consultation");

  return (
    <section className="space-y-6" aria-labelledby="step-history">
      <StepHeading id="step-history" title="Riwayat dan harapanmu">
        Pertanyaan bertanda opsional boleh dijawab singkat atau dilewati. Kita bisa membicarakannya lebih jauh saat sesi.
      </StepHeading>

      <LongAnswer
        form={form}
        name="screening.problem_origin"
        label={<Numbered n={5}>{SCREENING_QUESTIONS.problem_origin}</Numbered>}
        placeholder="Misalnya peristiwa atau masa ketika kamu mulai merasakannya."
        max={2000}
        optional
      />
      <LongAnswer
        form={form}
        name="screening.coping_efforts"
        label={<Numbered n={6}>{SCREENING_QUESTIONS.coping_efforts}</Numbered>}
        placeholder="Misalnya bercerita ke teman, menulis jurnal, beribadah, berolahraga, atau hal lain."
        max={2000}
        optional
      />
      <OptionField
        form={form}
        name="screening.previous_consultation"
        label={<Numbered n={7}>{SCREENING_QUESTIONS.previous_consultation}</Numbered>}
        options={PREVIOUS_CONSULTATION_OPTIONS}
        columns="sm:grid-cols-3"
      />
      {previous === "yes" && (
        <LongAnswer
          form={form}
          name="screening.previous_consultation_detail"
          label="Bila berkenan, ceritakan singkat: dengan siapa, kapan, dan bagaimana hasilnya."
          placeholder="Contoh: psikolog di kampus, tahun 2025, 3 sesi."
          max={500}
          rows={3}
          optional
        />
      )}
      <LongAnswer
        form={form}
        name="screening.consultation_expectation"
        label={<Numbered n={8}>{SCREENING_QUESTIONS.consultation_expectation}</Numbered>}
        placeholder="Tuliskan apa yang kamu harapkan, walau singkat."
        max={1500}
        rows={3}
      />

      <Alert variant="info">
        <AlertDescription>
          Formulir ini tidak dipantau setiap saat dan bukan layanan darurat. Jika kamu atau orang di sekitarmu berada dalam
          bahaya, hubungi 112 atau IGD terdekat.{" "}
          <Link href="/disclaimer-darurat" target="_blank" className="underline underline-offset-2">
            Info darurat
          </Link>
        </AlertDescription>
      </Alert>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Step 3 — review & consent
// ---------------------------------------------------------------------------
const CONSENT_ITEMS: { name: FieldPath<IntakeFormInput>; label: React.ReactNode }[] = [
  { name: "consents.data_processing", label: "Saya setuju data pribadi saya diproses untuk administrasi dan layanan konseling." },
  { name: "consents.screening_use", label: "Saya setuju jawaban keluhan saya digunakan psikolog untuk mempersiapkan sesi." },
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
  const categories = v.categories.categories ?? [];

  return (
    <section className="space-y-6" aria-labelledby="step-review">
      <StepHeading id="step-review" title="Periksa kembali sebelum dikirim" />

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
            <Row
              label="Data diri"
              value={[
                labelOf(GENDER_OPTIONS, v.client.gender),
                v.client.age ? `${String(v.client.age)} tahun` : "",
                labelOf(MARITAL_STATUS_OPTIONS, v.client.marital_status),
              ]
                .filter(Boolean)
                .join(" · ")}
            />
            <Row label="Domisili" value={v.client.city} />
            <Row label="WhatsApp" value={v.client.phone} />
            {categories.length > 0 && <Row label="Area" value={categories.join(", ")} />}
            <Row label="Cerita singkat" value={v.screening.initial_story} multiline />
          </dl>
        </CardContent>
      </Card>

      <Alert variant="info">
        <MessageCircle aria-hidden />
        <AlertTitle>Setelah ini lanjut ke WhatsApp</AlertTitle>
        <AlertDescription>
          Kamu akan diarahkan ke WhatsApp untuk menyepakati jadwal dan pembayaran. Pesannya hanya berisi nomor pendaftaran,
          nama, layanan, dan biaya. Ceritamu tetap tersimpan aman di sistem.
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
      <div className="mx-auto flex size-16 animate-pop-in items-center justify-center rounded-full bg-peach-100">
        <CheckCircle2 className="size-9 text-peach-800" aria-hidden />
      </div>
      <div>
        <h2 className="font-serif text-3xl font-semibold">Terima kasih, formulirmu sudah kami terima</h2>
        <p className="mt-2 text-muted-foreground">Satu langkah lagi: sepakati jadwal dan pembayaran lewat WhatsApp.</p>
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
          <p className="text-sm text-muted-foreground">Pesannya sudah terisi otomatis, kamu tinggal menekan kirim.</p>
        </div>
      ) : (
        <Alert variant="destructive" className="text-left">
          <AlertTitle>WhatsApp belum diatur</AlertTitle>
          <AlertDescription>
            Simpan nomor pendaftaran <strong>{result.requestNumber}</strong>. Psikolog akan menghubungimu lewat nomor WhatsApp
            yang kamu isi.
          </AlertDescription>
        </Alert>
      )}

      <p className="mx-auto flex max-w-md items-start gap-2 text-left text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
        Jawabanmu tersimpan aman dan hanya dibaca psikolog. Kamu tidak perlu mengirim ulang ceritamu lewat WhatsApp.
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
