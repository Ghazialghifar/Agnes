import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Lock, MessageCircle } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth/staff";
import { BOOKING_STATUS, PAYMENT_STATUS } from "@/lib/booking/labels";
import { ageFromDateOfBirth, formatDateLong, formatDateTimeWib, formatTimeWib } from "@/lib/datetime";
import { formatRupiah, toWhatsAppNumber } from "@/lib/utils";
import { DAILY_IMPACT_LEVELS, GENDER_OPTIONS, PREVIOUS_CONSULTATION_OPTIONS, PROBLEM_DURATIONS } from "@/lib/validations/intake";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmSubmit } from "@/components/dashboard/confirm-submit";
import { cancelBookingByPsychologist, confirmManualPayment } from "../actions";

export const dynamic = "force-dynamic";

const NOTICES: Record<string, { variant: "success" | "warning" | "destructive"; text: string }> = {
  paid: { variant: "success", text: "Pembayaran dikonfirmasi. Booking sekarang berstatus terkonfirmasi." },
  already_paid: { variant: "warning", text: "Pembayaran booking ini sudah dikonfirmasi sebelumnya." },
  late_conflict: {
    variant: "destructive",
    text: "Pembayaran dicatat, tetapi slot sudah diambil booking lain karena batas waktu tahan slot terlewati. Hubungi klien untuk jadwal pengganti atau refund.",
  },
  cancelled: { variant: "success", text: "Booking dibatalkan dan slot dilepas." },
  not_cancellable: { variant: "warning", text: "Booking ini sudah tidak aktif sehingga tidak bisa dibatalkan." },
  error: { variant: "destructive", text: "Terjadi kesalahan. Data tidak berubah, silakan coba lagi." },
};

function labelOf(options: readonly { value: string; label: string }[], value: string | null | undefined) {
  return options.find((o) => o.value === value)?.label ?? value ?? "-";
}

export default async function BookingDetailPage({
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
  const { data: booking } = await supabase.from("bookings").select("*").eq("id", id).maybeSingle();
  if (!booking) notFound();

  const [{ data: client }, { data: intake }, { data: payments }] = await Promise.all([
    supabase
      .from("clients")
      .select("nickname, date_of_birth, gender, city, occupation")
      .eq("id", booking.client_id)
      .maybeSingle(),
    // RLS returns no row unless the signed-in user is the psychologist.
    supabase.from("intake_responses").select("*").eq("booking_id", id).maybeSingle(),
    supabase
      .from("payments")
      .select("order_id, provider, amount, status, paid_at, created_at")
      .eq("booking_id", id)
      .order("created_at", { ascending: false }),
  ]);

  const status = BOOKING_STATUS[booking.booking_status];
  const pay = PAYMENT_STATUS[booking.payment_status];
  const age = client?.date_of_birth ? ageFromDateOfBirth(client.date_of_birth) : null;
  const canConfirmPayment =
    booking.payment_status !== "paid" &&
    (booking.booking_status === "pending_payment" || booking.booking_status === "expired");
  const canCancel = ["pending_payment", "confirmed", "rescheduled"].includes(booking.booking_status);
  const holdExpired = booking.hold_expires_at ? new Date(booking.hold_expires_at) < new Date() : false;
  const clientWa = `https://wa.me/${toWhatsAppNumber(booking.client_phone)}`;
  const noticeInfo = notice ? NOTICES[notice] : undefined;

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-3">
        <Link href="/dashboard/booking">
          <ChevronLeft className="size-4" /> Semua booking
        </Link>
      </Button>

      {noticeInfo && (
        <Alert variant={noticeInfo.variant}>
          <AlertDescription>{noticeInfo.text}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{booking.booking_number}</p>
          <h1 className="text-2xl font-semibold">{booking.client_name}</h1>
          <p className="mt-1 text-muted-foreground">
            {formatDateLong(booking.start_at)}, {formatTimeWib(booking.start_at)}–{formatTimeWib(booking.end_at)} WIB ·{" "}
            {booking.service_name}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge variant={booking.service_type}>{booking.service_type === "online" ? "Online" : "Offline"}</Badge>
          <Badge variant={status.variant}>{status.label}</Badge>
          <Badge variant={pay.variant}>{pay.label}</Badge>
        </div>
      </div>

      {/* Payment & actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pembayaran</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="grid gap-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">Tagihan</dt>
              <dd className="font-medium">{formatRupiah(booking.amount)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Dibayar</dt>
              <dd className="font-medium">{formatRupiah(booking.amount_paid)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Slot ditahan sampai</dt>
              <dd className="font-medium">
                {booking.hold_expires_at ? `${formatDateTimeWib(booking.hold_expires_at)} WIB` : "-"}
                {holdExpired && booking.booking_status !== "confirmed" ? " (lewat)" : ""}
              </dd>
            </div>
          </dl>

          {payments && payments.length > 0 && (
            <ul className="space-y-1 text-xs text-muted-foreground">
              {payments.map((p) => (
                <li key={p.order_id}>
                  {p.order_id} · {p.provider} · {PAYMENT_STATUS[p.status].label}
                  {p.paid_at ? ` · dibayar ${formatDateTimeWib(p.paid_at)}` : ""}
                </li>
              ))}
            </ul>
          )}

          {booking.booking_status === "expired" && canConfirmPayment && (
            <Alert variant="warning">
              <AlertDescription>
                Batas tahan slot sudah lewat. Konfirmasi tetap bisa dilakukan selama slot belum diambil booking lain; sistem
                akan memeriksanya otomatis.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex flex-wrap gap-3">
            {canConfirmPayment && (
              <form action={confirmManualPayment}>
                <input type="hidden" name="bookingId" value={booking.id} />
                <ConfirmSubmit
                  confirmMessage={`Konfirmasi bahwa pembayaran ${formatRupiah(booking.amount)} untuk ${booking.booking_number} sudah diterima?`}
                >
                  Konfirmasi pembayaran diterima
                </ConfirmSubmit>
              </form>
            )}
            <Button asChild variant="outline">
              <a href={clientWa} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="size-4" /> Chat klien ({booking.client_phone})
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Administrative data */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Data klien</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <Field label="Nama lengkap" value={booking.client_name} />
            <Field label="Nama panggilan" value={client?.nickname} />
            <Field label="Usia" value={age !== null ? `${age} tahun` : null} />
            <Field label="Jenis kelamin" value={client?.gender ? labelOf(GENDER_OPTIONS, client.gender) : null} />
            <Field label="WhatsApp" value={booking.client_phone} />
            <Field label="Email" value={booking.client_email} />
            <Field label="Domisili" value={client?.city} />
            <Field label="Pekerjaan / pendidikan" value={client?.occupation} />
          </dl>
        </CardContent>
      </Card>

      {/* Pre-session review (sensitive) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Lock className="size-4 text-muted-foreground" aria-hidden /> Screening awal (rahasia)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {staff.role !== "psychologist" ? (
            <p className="text-sm text-muted-foreground">Hanya akun psikolog yang dapat membaca screening.</p>
          ) : !intake ? (
            <p className="text-sm text-muted-foreground">Screening untuk booking ini tidak ditemukan.</p>
          ) : (
            <div className="space-y-6">
              <p className="text-xs text-muted-foreground">
                Diisi {formatDateTimeWib(intake.created_at)} WIB · persetujuan versi {intake.consent_version}. Jawaban klien
                ditampilkan apa adanya, tanpa interpretasi otomatis.
              </p>
              <Section title="Kategori konsultasi">
                <div className="flex flex-wrap gap-1.5">
                  {intake.consultation_categories.map((c) => (
                    <Badge key={c} variant="outline">
                      {c === "Lainnya" && intake.other_category ? `Lainnya: ${intake.other_category}` : c}
                    </Badge>
                  ))}
                </div>
              </Section>
              <Section title="Gambaran situasi / permasalahan">
                <p className="whitespace-pre-line break-words text-[15px] leading-relaxed">{intake.initial_story}</p>
              </Section>
              <dl className="grid gap-4 text-sm sm:grid-cols-3">
                <Field label="Sejak kapan" value={labelOf(PROBLEM_DURATIONS, intake.problem_duration)} />
                <Field label="Pengaruh ke aktivitas" value={labelOf(DAILY_IMPACT_LEVELS, intake.daily_activity_impact)} />
                <Field label="Pernah konsultasi" value={labelOf(PREVIOUS_CONSULTATION_OPTIONS, intake.previous_consultation)} />
              </dl>
              <Section title="Harapan dari sesi">
                <p className="whitespace-pre-line break-words text-[15px] leading-relaxed">
                  {intake.consultation_expectation || <span className="text-muted-foreground">Tidak diisi</span>}
                </p>
              </Section>
            </div>
          )}
        </CardContent>
      </Card>

      {canCancel && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Batalkan booking</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={cancelBookingByPsychologist} className="space-y-3">
              <input type="hidden" name="bookingId" value={booking.id} />
              <label className="block text-sm text-muted-foreground" htmlFor="reason">
                Alasan (opsional, untuk catatan internal)
              </label>
              <Textarea id="reason" name="reason" rows={2} maxLength={500} />
              {booking.payment_status === "paid" && (
                <p className="text-sm text-earth-700">Booking ini sudah dibayar. Setelah dibatalkan, proses refund secara manual.</p>
              )}
              <ConfirmSubmit variant="destructive" confirmMessage={`Batalkan booking ${booking.booking_number}? Slot akan dilepas.`}>
                Batalkan booking
              </ConfirmSubmit>
            </form>
          </CardContent>
        </Card>
      )}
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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}
