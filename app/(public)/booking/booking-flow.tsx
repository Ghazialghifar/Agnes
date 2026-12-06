"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider } from "react-hook-form";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, LoaderCircle, MapPin, Video } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatDateLong, formatTimeWib, todayWib, addDays, wibTimeToDate } from "@/lib/datetime";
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
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  clientInfoSchema,
  screeningSchema,
  consentSchema,
  consultationCategoriesSchema,
  CONSULTATION_CATEGORIES,
  PROBLEM_DURATIONS,
  DAILY_IMPACT_LEVELS,
  PREVIOUS_CONSULTATION_OPTIONS,
  type ClientInfo,
  type Screening,
  type Consent,
  type ConsultationCategories,
} from "@/lib/validations/intake";
import type { ServicesRow, ServiceType } from "@/types/database";

const STEPS = [
  { id: "service", label: "Layanan" },
  { id: "schedule", label: "Jadwal" },
  { id: "identity", label: "Identitas" },
  { id: "screening", label: "Screening" },
  { id: "review", label: "Konfirmasi" },
] as const;

type BookingData = {
  serviceId: string | null;
  serviceType: ServiceType | null;
  serviceName: string;
  price: number;
  durationMinutes: number;
  date: string;
  time: string;
  client: ClientInfo;
  categories: ConsultationCategories;
  screening: Screening;
  consent: Consent;
};

const initialData: BookingData = {
  serviceId: null,
  serviceType: null,
  serviceName: "",
  price: 0,
  durationMinutes: 60,
  date: "",
  time: "",
  client: { full_name: "", email: "", phone: "" },
  categories: { categories: [] },
  screening: {
    initial_story: "",
    problem_duration: "unsure",
    daily_activity_impact: "moderate",
    previous_consultation: "no",
  },
  consent: {
    data_processing: true as const,
    screening_use: true as const,
    privacy_policy: true as const,
    terms: true as const,
    cancellation_policy: true as const,
  },
};

export function BookingFlow({ initialServiceSlug }: { initialServiceSlug?: string }) {
  const router = useRouter();
  const [step, setStep] = React.useState(0);
  const [data, setData] = React.useState<BookingData>(initialData);
  const [services, setServices] = React.useState<ServicesRow[]>([]);
  const [availableDates, setAvailableDates] = React.useState<string[]>([]);
  const [slots, setSlots] = React.useState<{ startWib: string; endWib: string; start: Date }[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Fetch services on mount
  React.useEffect(() => {
    fetch("/api/services")
      .then((res) => res.json())
      .then((result) => {
        if (result.services) {
          setServices(result.services);
          // Pre-select service if slug provided
          if (initialServiceSlug) {
            const svc = result.services.find((s: ServicesRow) => s.slug === initialServiceSlug);
            if (svc) {
              setData((d) => ({
                ...d,
                serviceId: svc.id,
                serviceType: svc.type,
                serviceName: svc.name,
                price: svc.price,
                durationMinutes: svc.duration_minutes,
              }));
              setStep(1);
            }
          }
        }
      })
      .catch(() => setError("Gagal memuat layanan. Silakan refresh halaman."));
  }, [initialServiceSlug]);

  // Fetch available dates when service is selected
  React.useEffect(() => {
    if (!data.serviceId) return;
    
    const from = todayWib();
    const to = addDays(from, 30);
    
    fetch(`/api/availability?serviceId=${data.serviceId}&from=${from}&to=${to}`)
      .then((res) => res.json())
      .then((result) => {
        if (result.days) {
          setAvailableDates(result.days.map((d: { date: string }) => d.date));
        }
      })
      .catch(() => {});
  }, [data.serviceId]);

  // Fetch slots when date changes
  React.useEffect(() => {
    if (!data.serviceId || !data.date) {
      setSlots([]);
      return;
    }
    
    setLoading(true);
    fetch(`/api/availability?serviceId=${data.serviceId}&from=${data.date}&to=${data.date}`)
      .then((res) => res.json())
      .then((result) => {
        if (result.days?.[0]?.slots) {
          setSlots(result.days[0].slots);
        } else {
          setSlots([]);
        }
      })
      .catch(() => setSlots([]))
      .finally(() => setLoading(false));
  }, [data.serviceId, data.date]);

  const canProceed = React.useMemo(() => {
    switch (step) {
      case 0: return data.serviceId !== null;
      case 1: return data.date !== "" && data.time !== "";
      case 2: return true; // Validated by form
      case 3: return true; // Validated by form
      case 4: return true;
      default: return false;
    }
  }, [step, data]);

  const handleNext = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const handleBack = () => setStep((s) => Math.max(s - 1, 0));

  const handleSubmit = async () => {
    if (!data.serviceId || !data.date || !data.time) return;
    
    setSubmitting(true);
    setError(null);
    
    try {
      const startAt = wibTimeToDate(data.date, data.time).toISOString();
      
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: data.serviceId,
          startAt,
          client: data.client,
          intake: {
            consultation_categories: data.categories.categories,
            other_category: data.categories.other_category,
            initial_story: data.screening.initial_story,
            problem_duration: data.screening.problem_duration,
            daily_activity_impact: data.screening.daily_activity_impact,
            previous_consultation: data.screening.previous_consultation,
            consultation_expectation: data.screening.consultation_expectation,
            consents: data.consent,
          },
        }),
      });
      
      const result = await res.json();
      
      if (!res.ok) {
        throw new Error(result.error || "Gagal membuat booking. Silakan coba lagi.");
      }
      
      // Redirect to payment
      router.push(`/booking/payment?orderId=${result.orderId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Langkah {step + 1} dari {STEPS.length}</span>
          <span className="text-muted-foreground">{STEPS[step].label}</span>
        </div>
        <Progress value={progress} />
      </div>

      {/* Step content */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {step === 0 && (
        <ServiceStep
          services={services}
          selectedId={data.serviceId}
          onSelect={(svc) => setData((d) => ({
            ...d,
            serviceId: svc.id,
            serviceType: svc.type,
            serviceName: svc.name,
            price: svc.price,
            durationMinutes: svc.duration_minutes,
          }))}
        />
      )}

      {step === 1 && (
        <ScheduleStep
          date={data.date}
          time={data.time}
          availableDates={availableDates}
          slots={slots}
          loading={loading}
          onDateSelect={(date) => setData((d) => ({ ...d, date, time: "" }))}
          onTimeSelect={(time) => setData((d) => ({ ...d, time }))}
        />
      )}

      {step === 2 && (
        <IdentityStep
          defaultValues={data.client}
          onSubmit={(client) => {
            setData((d) => ({ ...d, client }));
            handleNext();
          }}
        />
      )}

      {step === 3 && (
        <ScreeningStep
          defaultCategories={data.categories}
          defaultScreening={data.screening}
          onSubmit={(categories, screening) => {
            setData((d) => ({ ...d, categories, screening }));
            handleNext();
          }}
        />
      )}

      {step === 4 && (
        <ReviewStep
          data={data}
          consent={data.consent}
          onConsentChange={(consent) => setData((d) => ({ ...d, consent }))}
          onSubmit={handleSubmit}
          submitting={submitting}
        />
      )}

      {/* Navigation */}
      {step < 2 && (
        <div className="flex justify-between pt-4">
          <Button variant="ghost" disabled={step === 0} onClick={handleBack}>
            <ChevronLeft className="size-4" />
            Kembali
          </Button>
          <Button disabled={!canProceed} onClick={handleNext}>
            Lanjutkan
            <ChevronRight className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

function ServiceStep({
  services,
  selectedId,
  onSelect,
}: {
  services: ServicesRow[];
  selectedId: string | null;
  onSelect: (service: ServicesRow) => void;
}) {
  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-lg">Pilih Layanan</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {services.map((svc) => (
          <Card
            key={svc.id}
            className={cn(
              "cursor-pointer transition-colors",
              selectedId === svc.id && "border-primary ring-2 ring-primary/20",
            )}
            onClick={() => onSelect(svc)}
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <Badge variant={svc.type === "online" ? "online" : "offline"}>
                    {svc.type === "online" ? "Online" : "Offline"}
                  </Badge>
                  <h3 className="mt-2 font-semibold">{svc.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{svc.short_description}</p>
                </div>
                {svc.type === "online" ? (
                  <Video className="size-5 text-dusty-600" />
                ) : (
                  <MapPin className="size-5 text-sage-600" />
                )}
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-xl font-semibold">
                  {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(svc.price)}
                </span>
                <span className="text-sm text-muted-foreground">/ {svc.duration_minutes} menit</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ScheduleStep({
  date,
  time,
  availableDates,
  slots,
  loading,
  onDateSelect,
  onTimeSelect,
}: {
  date: string;
  time: string;
  availableDates: string[];
  slots: { startWib: string; endWib: string; start: Date }[];
  loading: boolean;
  onDateSelect: (date: string) => void;
  onTimeSelect: (time: string) => void;
}) {
  const selectedDate = date ? new Date(date + "T00:00:00") : undefined;

  return (
    <div className="space-y-6">
      <h2 className="font-semibold text-lg">Pilih Jadwal</h2>
      
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <Label className="mb-2 block">Tanggal</Label>
          <Calendar
            mode="single"
            selected={selectedDate}
            defaultMonth={selectedDate ?? new Date()}
            disabled={(d) => {
              const iso = format(d, "yyyy-MM-dd");
              return !availableDates.includes(iso);
            }}
            onSelect={(d) => {
              if (d) onDateSelect(format(d, "yyyy-MM-dd"));
            }}
          />
        </div>
        
        <div>
          <Label className="mb-2 block">Jam Tersedia</Label>
          {loading ? (
            <div className="flex h-48 items-center justify-center">
              <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : slots.length === 0 ? (
            <div className="flex h-48 items-center justify-center text-muted-foreground">
              {date ? "Tidak ada slot tersedia untuk tanggal ini" : "Pilih tanggal terlebih dahulu"}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {slots.map((slot) => (
                <Button
                  key={slot.startWib}
                  variant={time === slot.startWib ? "default" : "outline"}
                  size="sm"
                  onClick={() => onTimeSelect(slot.startWib)}
                >
                  {slot.startWib}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function IdentityStep({
  defaultValues,
  onSubmit,
}: {
  defaultValues: ClientInfo;
  onSubmit: (data: ClientInfo) => void;
}) {
  const form = useForm<ClientInfo>({
    resolver: zodResolver(clientInfoSchema),
    defaultValues,
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <h2 className="font-semibold text-lg">Informasi Pribadi</h2>
        
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="full_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nama lengkap</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Nama lengkap" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="nickname"
            render={({ field }) => (
              <FormItem>
                <FormLabel optional>Nama panggilan</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Nama panggilan" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" {...field} placeholder="email@contoh.com" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nomor WhatsApp</FormLabel>
              <FormControl>
                <Input {...field} placeholder="08xxxxxxxxxx" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="date_of_birth"
            render={({ field }) => (
              <FormItem>
                <FormLabel optional>Tanggal lahir</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="occupation"
            render={({ field }) => (
              <FormItem>
                <FormLabel optional>Pekerjaan / Status</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Contoh: Mahasiswa" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-between pt-4">
          <Button type="button" variant="ghost" onClick={() => form.handleSubmit(onSubmit)()}>
            <ChevronLeft className="size-4" />
            Kembali
          </Button>
          <Button type="submit">Lanjutkan</Button>
        </div>
      </form>
    </FormProvider>
  );
}

function ScreeningStep({
  defaultCategories,
  defaultScreening,
  onSubmit,
}: {
  defaultCategories: ConsultationCategories;
  defaultScreening: Screening;
  onSubmit: (categories: ConsultationCategories, screening: Screening) => void;
}) {
  const categoriesForm = useForm<ConsultationCategories>({
    resolver: zodResolver(consultationCategoriesSchema),
    defaultValues: defaultCategories,
  });

  const screeningForm = useForm<Screening>({
    resolver: zodResolver(screeningSchema),
    defaultValues: defaultScreening,
  });

  const handleSubmit = () => {
    const cat = categoriesForm.getValues();
    const scr = screeningForm.getValues();
    
    categoriesForm.clearErrors();
    screeningForm.clearErrors();
    
    const catValid = consultationCategoriesSchema.safeParse(cat);
    const scrValid = screeningSchema.safeParse(scr);
    
    if (!catValid.success) {
      categoriesForm.trigger();
      return;
    }
    if (!scrValid.success) {
      screeningForm.trigger();
      return;
    }
    
    onSubmit(catValid.data, scrValid.data);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-semibold text-lg">Informasi Konsultasi</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Ceritakan secara singkat kebutuhan konsultasimu. Informasi ini membantu psikolog mempersiapkan sesi.
        </p>
      </div>

      <div className="space-y-4">
        <Label>Apa yang membuat kamu ingin melakukan konsultasi?</Label>
        <div className="grid gap-2 sm:grid-cols-2">
          {CONSULTATION_CATEGORIES.map((cat) => (
            <label
              key={cat}
              className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 hover:bg-muted/50"
            >
              <Checkbox
                checked={categoriesForm.watch("categories")?.includes(cat)}
                onCheckedChange={(checked) => {
                  const current = categoriesForm.getValues("categories") ?? [];
                  if (checked) {
                    categoriesForm.setValue("categories", [...current, cat]);
                  } else {
                    categoriesForm.setValue("categories", current.filter((c) => c !== cat));
                  }
                }}
              />
              <span className="text-sm">{cat}</span>
            </label>
          ))}
        </div>
        {categoriesForm.formState.errors.categories && (
          <p className="text-sm text-destructive">{categoriesForm.formState.errors.categories.message}</p>
        )}
        
        {categoriesForm.watch("categories")?.includes("Lainnya") && (
          <FormField
            control={categoriesForm.control}
            name="other_category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Jelaskan kategori lainnya</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Kategori lainnya" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
      </div>

      <FormField
        control={screeningForm.control}
        name="initial_story"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Bisa ceritakan sedikit mengenai situasi atau permasalahan yang sedang kamu hadapi?</FormLabel>
            <FormControl>
              <Textarea
                {...field}
                placeholder="Kamu bisa mulai dari situasi yang terjadi, apa yang kamu rasakan, atau hal yang paling mengganggu pikiranmu. Ceritakan secukupnya sesuai kenyamananmu."
                rows={5}
              />
            </FormControl>
            <FormDescription>{field.value?.length ?? 0} / 3000 karakter</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={screeningForm.control}
        name="problem_duration"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Sejak kapan kamu mulai mengalami situasi tersebut?</FormLabel>
            <RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-2 sm:grid-cols-2">
              {PROBLEM_DURATIONS.map((d) => (
                <RadioCard key={d.value} value={d.value} id={`duration-${d.value}`} label={d.label} />
              ))}
            </RadioGroup>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={screeningForm.control}
        name="daily_activity_impact"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Seberapa besar situasi tersebut memengaruhi aktivitas sehari-hari?</FormLabel>
            <RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-2 sm:grid-cols-2">
              {DAILY_IMPACT_LEVELS.map((d) => (
                <RadioCard key={d.value} value={d.value} id={`impact-${d.value}`} label={d.label} />
              ))}
            </RadioGroup>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={screeningForm.control}
        name="previous_consultation"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Apakah sebelumnya kamu pernah melakukan konsultasi dengan psikolog atau profesional kesehatan mental?</FormLabel>
            <RadioGroup value={field.value} onValueChange={field.onChange} className="flex gap-4">
              {PREVIOUS_CONSULTATION_OPTIONS.map((d) => (
                <RadioCard key={d.value} value={d.value} id={`prev-${d.value}`} label={d.label} />
              ))}
            </RadioGroup>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={screeningForm.control}
        name="consultation_expectation"
        render={({ field }) => (
          <FormItem>
            <FormLabel optional>Apa yang ingin kamu dapatkan atau pahami melalui sesi konsultasi ini?</FormLabel>
            <FormControl>
              <Textarea {...field} placeholder="Tuliskan harapanmu dari sesi konsultasi..." rows={3} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="flex justify-between pt-4">
        <Button type="button" variant="ghost" onClick={handleSubmit}>
          <ChevronLeft className="size-4" />
          Kembali
        </Button>
        <Button onClick={handleSubmit}>Lanjutkan</Button>
      </div>
    </div>
  );
}

function ReviewStep({
  data,
  consent,
  onConsentChange,
  onSubmit,
  submitting,
}: {
  data: BookingData;
  consent: Consent;
  onConsentChange: (consent: Consent) => void;
  onSubmit: () => void;
  submitting: boolean;
}) {
  const [showEmergency, setShowEmergency] = React.useState(false);

  return (
    <div className="space-y-6">
      <h2 className="font-semibold text-lg">Konfirmasi Booking</h2>

      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Layanan</p>
              <p className="font-medium">{data.serviceName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Biaya</p>
              <p className="font-medium">
                {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(data.price)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tanggal</p>
              <p className="font-medium">{data.date ? formatDateLong(data.date) : "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Jam</p>
              <p className="font-medium">{data.time ? `${data.time} WIB` : "-"}</p>
            </div>
          </div>
          
          <div className="border-t pt-4">
            <p className="text-sm text-muted-foreground">Nama</p>
            <p className="font-medium">{data.client.full_name}</p>
            <p className="text-sm text-muted-foreground mt-2">Email</p>
            <p className="font-medium">{data.client.email}</p>
            <p className="text-sm text-muted-foreground mt-2">WhatsApp</p>
            <p className="font-medium">{data.client.phone}</p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h3 className="font-medium">Persetujuan</h3>
        
        <label className="flex items-start gap-3">
          <Checkbox
            checked={consent.data_processing}
            onCheckedChange={(checked) => onConsentChange({ ...consent, data_processing: checked as boolean })}
          />
          <span className="text-sm">
            Saya menyetujui pemrosesan data pribadi saya sesuai{" "}
            <a href="/kebijakan-privasi" className="text-primary underline" target="_blank">
              Kebijakan Privasi
            </a>.
          </span>
        </label>
        
        <label className="flex items-start gap-3">
          <Checkbox
            checked={consent.screening_use}
            onCheckedChange={(checked) => onConsentChange({ ...consent, screening_use: checked as boolean })}
          />
          <span className="text-sm">
            Saya memahami bahwa informasi yang saya sampaikan akan digunakan oleh psikolog untuk mempersiapkan sesi konsultasi.
          </span>
        </label>
        
        <label className="flex items-start gap-3">
          <Checkbox
            checked={consent.terms}
            onCheckedChange={(checked) => onConsentChange({ ...consent, terms: checked as boolean })}
          />
          <span className="text-sm">
            Saya menyetujui{" "}
            <a href="/syarat-dan-ketentuan" className="text-primary underline" target="_blank">
              Syarat dan Ketentuan
            </a>.
          </span>
        </label>
        
        <label className="flex items-start gap-3">
          <Checkbox
            checked={consent.cancellation_policy}
            onCheckedChange={(checked) => onConsentChange({ ...consent, cancellation_policy: checked as boolean })}
          />
          <span className="text-sm">
            Saya menyetujui{" "}
            <a href="/kebijakan-pembatalan" className="text-primary underline" target="_blank">
              Kebijakan Pembatalan dan Reschedule
            </a>.
          </span>
        </label>
      </div>

      <Alert variant="warning">
        <AlertDescription>
          <strong>Penting:</strong> Layanan ini bukan layanan darurat. Jika kamu sedang mengalami krisis atau
          membutuhkan bantuan segera, silakan hubungi layanan darurat setempat atau kunjungi IGD rumah sakit terdekat.
        </AlertDescription>
      </Alert>

      <div className="flex justify-between pt-4">
        <Button type="button" variant="ghost" disabled={submitting}>
          <ChevronLeft className="size-4" />
          Kembali
        </Button>
        <Button
          disabled={!consent.data_processing || !consent.screening_use || !consent.terms || !consent.cancellation_policy || submitting}
          onClick={onSubmit}
        >
          {submitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Memproses...
            </>
          ) : (
            "Bayar Sekarang"
          )}
        </Button>
      </div>
    </div>
  );
}
