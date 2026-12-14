import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth/staff";
import { REQUEST_PAYMENT, REQUEST_STATUS } from "@/lib/booking/labels";
import { formatDateShort, formatTimeWib } from "@/lib/datetime";
import { formatRupiah } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { RequestStatus } from "@/types/database";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

const FILTERS: { value: string; label: string; statuses?: RequestStatus[] }[] = [
  { value: "aktif", label: "Perlu ditindaklanjuti", statuses: ["new", "contacted"] },
  { value: "terjadwal", label: "Terjadwal", statuses: ["scheduled"] },
  { value: "selesai", label: "Selesai", statuses: ["completed"] },
  { value: "batal", label: "Batal", statuses: ["cancelled"] },
  { value: "semua", label: "Semua" },
];

export default async function RequestListPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; q?: string; page?: string }>;
}) {
  await requireStaff();
  const params = await searchParams;
  const filter = FILTERS.find((f) => f.value === params.filter) ?? FILTERS[0]!;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  // Strip characters with meaning in PostgREST filter syntax.
  const q = (params.q ?? "").replace(/[%,()*\\]/g, " ").trim().slice(0, 80);

  const supabase = await createClient();
  let query = supabase
    .from("consultation_requests")
    .select("id, request_number, client_name, service_name, amount, status, payment_status, scheduled_at, created_at", {
      count: "exact",
    });
  if (filter.statuses) query = query.in("status", filter.statuses);
  if (q) query = query.or(`client_name.ilike.%${q}%,request_number.ilike.%${q}%,client_email.ilike.%${q}%,client_phone.ilike.%${q}%`);

  const orderByScheduled = filter.value === "terjadwal";
  const { data, count, error } = await query
    .order(orderByScheduled ? "scheduled_at" : "created_at", { ascending: orderByScheduled })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  const href = (o: Record<string, string | number | undefined>) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries({ filter: filter.value, q: q || undefined, ...o }))
      if (v !== undefined && v !== "") sp.set(k, String(v));
    return `/dashboard/permintaan?${sp.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Permintaan Konsultasi</h1>
        <p className="text-muted-foreground">Dari formulir website. Jadwal dan pembayaran dicatat di sini setelah disepakati lewat WhatsApp.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button key={f.value} asChild size="sm" variant={f.value === filter.value ? "default" : "outline"}>
            <Link href={href({ filter: f.value, page: undefined })} aria-current={f.value === filter.value ? "page" : undefined}>
              {f.label}
            </Link>
          </Button>
        ))}
      </div>

      <form className="flex gap-3" action="/dashboard/permintaan">
        <input type="hidden" name="filter" value={filter.value} />
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input name="q" defaultValue={q} placeholder="Cari nama, nomor WhatsApp, atau no. pendaftaran" className="pl-10" aria-label="Cari" />
        </div>
        <Button type="submit" variant="outline">
          Cari
        </Button>
      </form>

      {error ? (
        <Card>
          <CardContent className="p-6 text-sm text-destructive">Gagal memuat data.</CardContent>
        </Card>
      ) : !data || data.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-muted-foreground">Belum ada permintaan pada filter ini.</CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <ul className="divide-y divide-border/60">
              {data.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/dashboard/permintaan/${r.id}`}
                    className="grid gap-2 px-5 py-4 transition-colors hover:bg-muted/50 sm:grid-cols-[1.3fr_1fr_auto] sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{r.client_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {r.request_number} · masuk {formatDateShort(r.created_at)}
                      </p>
                    </div>
                    <div className="text-sm">
                      <p>{r.service_name}</p>
                      <p className="text-muted-foreground">
                        {formatRupiah(r.amount)}
                        {r.scheduled_at ? ` · ${formatDateShort(r.scheduled_at)} ${formatTimeWib(r.scheduled_at)} WIB` : ""}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 sm:justify-end">
                      <Badge variant={REQUEST_STATUS[r.status].variant}>{REQUEST_STATUS[r.status].label}</Badge>
                      <Badge variant={REQUEST_PAYMENT[r.payment_status].variant}>{REQUEST_PAYMENT[r.payment_status].label}</Badge>
                    </div>
                  </Link>
                </li>
              ))}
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
