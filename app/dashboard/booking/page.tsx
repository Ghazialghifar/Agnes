import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth/staff";
import { BOOKING_STATUS, PAYMENT_STATUS } from "@/lib/booking/labels";
import { formatDateShort, formatTimeWib } from "@/lib/datetime";
import { formatRupiah } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { BookingStatus } from "@/types/database";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

const FILTERS: { value: string; label: string; statuses?: BookingStatus[]; upcoming?: boolean; past?: boolean }[] = [
  { value: "perlu-tindakan", label: "Menunggu pembayaran", statuses: ["pending_payment"] },
  { value: "mendatang", label: "Mendatang", statuses: ["confirmed", "rescheduled"], upcoming: true },
  { value: "selesai", label: "Lewat / selesai", statuses: ["confirmed", "rescheduled", "completed"], past: true },
  { value: "batal", label: "Batal / kedaluwarsa", statuses: ["cancelled_by_client", "cancelled_by_psychologist", "expired"] },
  { value: "semua", label: "Semua" },
];

export default async function BookingListPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; q?: string; page?: string; layanan?: string }>;
}) {
  await requireStaff();
  const params = await searchParams;
  const filter = FILTERS.find((f) => f.value === params.filter) ?? FILTERS[0]!;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  // Strip characters that have meaning in PostgREST filter syntax.
  const q = (params.q ?? "").replace(/[%,()*\\]/g, " ").trim().slice(0, 80);
  const serviceType = params.layanan === "online" || params.layanan === "offline" ? params.layanan : undefined;

  const supabase = await createClient();
  const now = new Date().toISOString();

  let query = supabase
    .from("bookings")
    .select(
      "id, booking_number, client_name, client_phone, service_name, service_type, start_at, end_at, booking_status, payment_status, amount, hold_expires_at",
      { count: "exact" },
    );
  if (filter.statuses) query = query.in("booking_status", filter.statuses);
  if (filter.upcoming) query = query.gte("end_at", now);
  if (filter.past) query = query.lt("end_at", now);
  if (serviceType) query = query.eq("service_type", serviceType);
  if (q) query = query.or(`client_name.ilike.%${q}%,booking_number.ilike.%${q}%,client_email.ilike.%${q}%`);

  const ascending = filter.value === "mendatang" || filter.value === "perlu-tindakan";
  const { data: bookings, count, error } = await query
    .order("start_at", { ascending })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  const href = (overrides: Record<string, string | number | undefined>) => {
    const sp = new URLSearchParams();
    const merged = { filter: filter.value, q: q || undefined, layanan: serviceType, page: undefined, ...overrides };
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && v !== "") sp.set(k, String(v));
    return `/dashboard/booking?${sp.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Booking & Screening</h1>
        <p className="text-muted-foreground">Konfirmasi pembayaran, lihat jadwal, dan baca screening sebelum sesi.</p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter status">
        {FILTERS.map((f) => (
          <Button key={f.value} asChild size="sm" variant={f.value === filter.value ? "default" : "outline"}>
            <Link href={href({ filter: f.value })} role="tab" aria-selected={f.value === filter.value}>
              {f.label}
            </Link>
          </Button>
        ))}
      </div>

      <form className="flex flex-col gap-3 sm:flex-row" action="/dashboard/booking">
        <input type="hidden" name="filter" value={filter.value} />
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input name="q" defaultValue={q} placeholder="Cari nama, email, atau nomor booking" className="pl-10" aria-label="Cari booking" />
        </div>
        <select
          name="layanan"
          defaultValue={serviceType ?? ""}
          aria-label="Filter layanan"
          className="h-11 rounded-xl border border-input bg-card px-3 text-sm"
        >
          <option value="">Semua layanan</option>
          <option value="online">Online</option>
          <option value="offline">Offline</option>
        </select>
        <Button type="submit" variant="outline">
          Terapkan
        </Button>
      </form>

      {error ? (
        <Card>
          <CardContent className="p-6 text-sm text-destructive">Gagal memuat data booking.</CardContent>
        </Card>
      ) : !bookings || bookings.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-muted-foreground">Tidak ada booking pada filter ini.</CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <ul className="divide-y divide-border/60">
              {bookings.map((b) => {
                const status = BOOKING_STATUS[b.booking_status];
                const pay = PAYMENT_STATUS[b.payment_status];
                return (
                  <li key={b.id}>
                    <Link
                      href={`/dashboard/booking/${b.id}`}
                      className="grid gap-2 px-5 py-4 transition-colors hover:bg-muted/50 sm:grid-cols-[1.3fr_1fr_auto] sm:items-center"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{b.client_name}</p>
                        <p className="text-xs text-muted-foreground">{b.booking_number}</p>
                      </div>
                      <div className="text-sm">
                        <p>
                          {formatDateShort(b.start_at)}, {formatTimeWib(b.start_at)}–{formatTimeWib(b.end_at)} WIB
                        </p>
                        <p className="text-muted-foreground">
                          <Badge variant={b.service_type} className="mr-2">
                            {b.service_type === "online" ? "Online" : "Offline"}
                          </Badge>
                          {formatRupiah(b.amount)}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5 sm:justify-end">
                        <Badge variant={status.variant}>{status.label}</Badge>
                        <Badge variant={pay.variant}>{pay.label}</Badge>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      )}

      {totalPages > 1 && (
        <nav className="flex items-center justify-between" aria-label="Halaman">
          <Button asChild variant="ghost" size="sm" className={page <= 1 ? "pointer-events-none opacity-40" : ""}>
            <Link href={href({ page: page - 1 })} aria-disabled={page <= 1}>
              <ChevronLeft className="size-4" /> Sebelumnya
            </Link>
          </Button>
          <span className="text-sm text-muted-foreground">
            Halaman {page} dari {totalPages}
          </span>
          <Button asChild variant="ghost" size="sm" className={page >= totalPages ? "pointer-events-none opacity-40" : ""}>
            <Link href={href({ page: page + 1 })} aria-disabled={page >= totalPages}>
              Berikutnya <ChevronRight className="size-4" />
            </Link>
          </Button>
        </nav>
      )}
    </div>
  );
}
