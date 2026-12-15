import Link from "next/link";
import { CalendarDays, CreditCard, Inbox, Users } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth/staff";
import { REQUEST_STATUS } from "@/lib/booking/labels";
import { addDays, formatDateShort, formatFriendlyDate, formatTimeWib, todayWib, wibStartOfDay } from "@/lib/datetime";
import { formatRupiah } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const staff = await requireStaff();
  const supabase = await createClient();

  const today = todayWib();
  const now = new Date().toISOString();
  const weekEnd = wibStartOfDay(addDays(today, 7)).toISOString();
  const monthStart = wibStartOfDay(`${today.slice(0, 7)}-01`).toISOString();

  const [newCount, scheduledWeek, paidMonth, monthTotal, needAction, upcoming] = await Promise.all([
    supabase.from("consultation_requests").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase
      .from("consultation_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "scheduled")
      .gte("scheduled_at", now)
      .lt("scheduled_at", weekEnd),
    supabase.from("consultation_requests").select("amount").eq("payment_status", "paid").gte("paid_at", monthStart),
    supabase.from("consultation_requests").select("id", { count: "exact", head: true }).gte("created_at", monthStart),
    supabase
      .from("consultation_requests")
      .select("id, request_number, client_name, service_name, status, created_at")
      .in("status", ["new", "contacted"])
      .order("created_at", { ascending: true })
      .limit(8),
    supabase
      .from("consultation_requests")
      .select("id, client_name, service_name, scheduled_at, payment_status")
      .eq("status", "scheduled")
      .gte("scheduled_at", now)
      .order("scheduled_at", { ascending: true })
      .limit(8),
  ]);

  const revenue = (paidMonth.data ?? []).reduce((n, r) => n + r.amount, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Ringkasan</h1>
        <p className="text-muted-foreground">Halo, {staff.fullName}.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat title="Permintaan baru" value={newCount.count ?? 0} icon={Inbox} />
        <Stat title="Sesi 7 hari ke depan" value={scheduledWeek.count ?? 0} icon={CalendarDays} />
        <Stat title="Pendaftar bulan ini" value={monthTotal.count ?? 0} icon={Users} />
        <Stat title="Pembayaran lunas bulan ini" value={formatRupiah(revenue)} icon={CreditCard} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Perlu ditindaklanjuti</CardTitle>
            <Button asChild variant="link" size="sm">
              <Link href="/dashboard/permintaan?filter=aktif">Lihat semua</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {!needAction.data?.length ? (
              <p className="text-sm text-muted-foreground">Semua permintaan sudah ditindaklanjuti.</p>
            ) : (
              <ul className="divide-y divide-border/60">
                {needAction.data.map((r) => (
                  <li key={r.id}>
                    <Link href={`/dashboard/permintaan/${r.id}`} className="flex items-center justify-between gap-3 py-3 hover:opacity-80">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{r.client_name}</span>
                        <span className="text-xs text-muted-foreground">
                          {r.service_name} · masuk {formatDateShort(r.created_at)}
                        </span>
                      </span>
                      <Badge variant={REQUEST_STATUS[r.status].variant}>{REQUEST_STATUS[r.status].label}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Sesi mendatang</CardTitle>
            <Button asChild variant="link" size="sm">
              <Link href="/dashboard/permintaan?filter=terjadwal">Lihat semua</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {!upcoming.data?.length ? (
              <p className="text-sm text-muted-foreground">Belum ada sesi terjadwal.</p>
            ) : (
              <ul className="divide-y divide-border/60">
                {upcoming.data.map((r) => (
                  <li key={r.id}>
                    <Link href={`/dashboard/permintaan/${r.id}`} className="flex items-center justify-between gap-3 py-3 hover:opacity-80">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{r.client_name}</span>
                        <span className="text-xs text-muted-foreground">
                          {r.scheduled_at ? `${formatFriendlyDate(r.scheduled_at)}, ${formatTimeWib(r.scheduled_at)} WIB` : "-"} ·{" "}
                          {r.service_name}
                        </span>
                      </span>
                      {r.payment_status !== "paid" && <Badge variant="warning">Belum bayar</Badge>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({ title, value, icon: Icon }: { title: string; value: string | number; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between p-5">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="mt-1 text-2xl font-semibold">{value}</p>
        </div>
        <div className="flex size-10 items-center justify-center rounded-full bg-mint-100">
          <Icon className="size-5 text-mint-800" />
        </div>
      </CardContent>
    </Card>
  );
}
