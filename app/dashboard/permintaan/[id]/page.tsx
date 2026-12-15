import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Lock, MessageCircle } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth/staff";
import { REQUEST_PAYMENT, REQUEST_STATUS } from "@/lib/booking/labels";
import { ageFromDateOfBirth, formatDateTimeWib, wibClockOf, wibDateOf } from "@/lib/datetime";
import { formatRupiah, toWhatsAppNumber } from "@/lib/utils";
import { AREA_OPTIONS, RELATIONSHIP_OPTIONS, labelFrom } from "@/lib/services/catalog";
import {
  DAILY_IMPACT_LEVELS,
  GENDER_OPTIONS,
  LAST_OCCURRENCES,
  MARITAL_STATUS_OPTIONS,
  PREVIOUS_CONSULTATION_OPTIONS,
  PROBLEM_DURATIONS,
  PROBLEM_FREQUENCIES,
  SCREENING_QUESTIONS,
} from "@/lib/validations/intake";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmSubmit } from "@/components/dashboard/confirm-submit";
import { updateRequest } from "../actions";

export const dynamic = "force-dynamic";

const NOTICES: Record<string, { variant: "success" | "warning" | "destructive"; text: string }> = {
  saved: { variant: "success", text: "Perubahan disimpan." },
  need_schedule: { variant: "warning", text: "Isi tanggal dan jam sesi sebelum menandai sebagai terjadwal." },
  invalid: { variant: "destructive", text: "Data tidak valid. Periksa kembali isian." },
  error: { variant: "destructive", text: "Terjadi kesalahan. Data tidak berubah, silakan coba lagi." },
};

function labelOf(options: readonly { value: string; label: string }[], value: string | null | undefined) {
  return options.find((o) => o.value === value)?.label ?? value ?? "-";
}

export default async function RequestDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const staff = await requireStaff();
  const { id } = await params;
  const { notice } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const { data: req } = await supabase.from("consultation_requests").select("*").eq("id", id).maybeSingle();
  if (!req) notFound();

  const [{ data: client }, { data: intake }] = await Promise.all([
    supabase
      .from("clients")
      .select("nickname, date_of_birth, gender, city, occupation, age, marital_status")
      .eq("id", req.client_id)
      .maybeSingle(),
    // RLS returns no row unless the signed-in user is the psychologist.
    supabase.from("intake_responses").select("*").eq("request_id", id).maybeSingle(),
  ]);

  const addons = Array.isArray(req.addons) ? (req.addons as { name?: string; price?: number }[]) : [];
  const age = client?.age ?? (client?.date_of_birth ? ageFromDateOfBirth(client.date_of_birth) : null);
  const noticeInfo = notice ? NOTICES[notice] : undefined;
  const clientWa = `https://wa.me/${toWhatsAppNumber(req.client_phone)}?text=${encodeURIComponent(
    `Halo ${client?.nickname || req.client_name}, ini terkait pendaftaran konsultasi ${req.request_number}.`,
  )}`;

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-3">
        <Link href="/dashboard/permintaan">
          <ChevronLeft className="size-4" /> Semua permintaan
        </Link>
      </Button>

      {noticeInfo && (
        <Alert variant={noticeInfo.variant}>
          <AlertDescription>{noticeInfo.text}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            {req.request_number} · masuk {formatDateTimeWib(req.created_at)} WIB
          </p>
          <h1 className="text-2xl font-semibold">{req.client_name}</h1>
          <p className="mt-1 text-muted-foreground">
            {req.service_name} · {formatRupiah(req.amount)}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge variant={REQUEST_STATUS[req.status].variant}>{REQUEST_STATUS[req.status].label}</Badge>
          <Badge variant={REQUEST_PAYMENT[req.payment_status].variant}>{REQUEST_PAYMENT[req.payment_status].label}</Badge>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Permintaan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <Field label="Layanan" value={req.service_name} />
            <Field label="Biaya dasar" value={formatRupiah(req.base_price)} />
            {addons.map((a, i) => (
              <Field key={i} label="Tambahan" value={`${a.name ?? "-"} (${formatRupiah(a.price ?? 0)})`} />
            ))}
            <Field label="Total" value={formatRupiah(req.amount)} />
            {req.relationship_status && <Field label="Status hubungan" value={labelFrom(RELATIONSHIP_OPTIONS, req.relationship_status)} />}
            {req.preferred_area && <Field label="Area tatap muka" value={labelFrom(AREA_OPTIONS, req.preferred_area)} />}
            <Field label="Waktu yang diharapkan" value={req.preferred_times.join(", ")} />
            <Field label="Catatan jadwal" value={req.preferred_note} />
          </dl>
          <Button asChild variant="outline">
            <a href={clientWa} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" /> Chat klien ({req.client_phone})
            </a>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Jadwal & pembayaran</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={updateRequest} className="space-y-4">
            <input type="hidden" name="requestId" value={req.id} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <select id="status" name="status" defaultValue={req.status} className="h-11 rounded-xl border border-input bg-card px-3 text-sm">
                  {Object.entries(REQUEST_STATUS).map(([value, s]) => (
                    <option key={value} value={value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="payment_status">Pembayaran</Label>
                <select
                  id="payment_status"
                  name="payment_status"
                  defaultValue={req.payment_status}
                  className="h-11 rounded-xl border border-input bg-card px-3 text-sm"
                >
                  {Object.entries(REQUEST_PAYMENT).map(([value, s]) => (
                    <option key={value} value={value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="scheduled_date">Tanggal sesi (WIB)</Label>
                <Input id="scheduled_date" name="scheduled_date" type="date" defaultValue={req.scheduled_at ? wibDateOf(req.scheduled_at) : ""} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="scheduled_time">Jam sesi (WIB)</Label>
                <Input id="scheduled_time" name="scheduled_time" type="time" defaultValue={req.scheduled_at ? wibClockOf(req.scheduled_at) : ""} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="admin_note">Catatan administrasi</Label>
              <Textarea id="admin_note" name="admin_note" rows={2} maxLength={500} defaultValue={req.admin_note ?? ""} />
              <p className="text-xs text-muted-foreground">
                Untuk hal administratif saja (lokasi, link meeting, dll). Jangan menulis catatan klinis di sini.
              </p>
            </div>
            {req.paid_at && <p className="text-xs text-muted-foreground">Ditandai lunas: {formatDateTimeWib(req.paid_at)} WIB</p>}
            <ConfirmSubmit confirmMessage="Simpan perubahan status, jadwal, dan pembayaran?">Simpan</ConfirmSubmit>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Data klien</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <Field label="Nama lengkap" value={req.client_name} />
            <Field label="Jenis kelamin" value={client?.gender ? labelOf(GENDER_OPTIONS, client.gender) : null} />
            <Field label="Usia" value={age !== null ? `${age} tahun` : null} />
            <Field
              label="Status perkawinan"
              value={client?.marital_status ? labelOf(MARITAL_STATUS_OPTIONS, client.marital_status) : null}
            />
            <Field label="Domisili" value={client?.city} />
            <Field label="WhatsApp" value={req.client_phone} />
            {/* Older requests only. */}
            {client?.nickname && <Field label="Nama panggilan" value={client.nickname} />}
            {req.client_email && <Field label="Email" value={req.client_email} />}
            {client?.occupation && <Field label="Pekerjaan / pendidikan" value={client.occupation} />}
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Lock className="size-4 text-muted-foreground" aria-hidden /> Keluhan & asesmen awal (rahasia)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {staff.role !== "psychologist" ? (
            <p className="text-sm text-muted-foreground">Hanya akun psikolog yang dapat membaca screening.</p>
          ) : !intake ? (
            <p className="text-sm text-muted-foreground">Screening untuk permintaan ini tidak ditemukan.</p>
          ) : (
            <div className="space-y-6">
              <p className="text-xs text-muted-foreground">
                Diisi {formatDateTimeWib(intake.created_at)} WIB · persetujuan versi {intake.consent_version}. Ditampilkan apa
                adanya, tanpa interpretasi otomatis.
              </p>
              {intake.consultation_categories.length > 0 && (
                <Section title="Area yang dipilih klien">
                  <div className="flex flex-wrap gap-1.5">
                    {intake.consultation_categories.map((c) => (
                      <Badge key={c} variant="outline">
                        {c === "Lainnya" && intake.other_category ? `Lainnya: ${intake.other_category}` : c}
                      </Badge>
                    ))}
                  </div>
                </Section>
              )}
              <Section title={`1. ${SCREENING_QUESTIONS.initial_story}`}>
                <LongText value={intake.initial_story} />
              </Section>
              <dl className="grid gap-4 text-sm sm:grid-cols-3">
                <Field label={`2. ${SCREENING_QUESTIONS.problem_duration}`} value={labelOf(PROBLEM_DURATIONS, intake.problem_duration)} />
                <Field
                  label={`3. ${SCREENING_QUESTIONS.problem_frequency}`}
                  value={intake.problem_frequency ? labelOf(PROBLEM_FREQUENCIES, intake.problem_frequency) : null}
                />
                <Field
                  label={`4. ${SCREENING_QUESTIONS.last_occurrence}`}
                  value={intake.last_occurrence ? labelOf(LAST_OCCURRENCES, intake.last_occurrence) : null}
                />
                {/* Asked by the previous form only. */}
                {intake.daily_activity_impact && (
                  <Field label="Pengaruh ke aktivitas" value={labelOf(DAILY_IMPACT_LEVELS, intake.daily_activity_impact)} />
                )}
              </dl>
              <Section title={`5. ${SCREENING_QUESTIONS.problem_origin}`}>
                <LongText value={intake.problem_origin} />
              </Section>
              <Section title={`6. ${SCREENING_QUESTIONS.coping_efforts}`}>
                <LongText value={intake.coping_efforts} />
              </Section>
              <Section title={`7. ${SCREENING_QUESTIONS.previous_consultation}`}>
                <p className="text-[15px] font-medium">{labelOf(PREVIOUS_CONSULTATION_OPTIONS, intake.previous_consultation)}</p>
                {intake.previous_consultation_detail && <LongText value={intake.previous_consultation_detail} />}
              </Section>
              <Section title={`8. ${SCREENING_QUESTIONS.consultation_expectation}`}>
                <LongText value={intake.consultation_expectation} />
              </Section>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium break-words">{value || "-"}</dd>
    </div>
  );
}

function LongText({ value }: { value: string | null | undefined }) {
  return (
    <p className="text-[15px] leading-relaxed break-words whitespace-pre-line">
      {value || <span className="text-muted-foreground">Tidak diisi</span>}
    </p>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}
