import Link from "next/link";
import { CalendarDays, CreditCard, Hourglass, Users } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth/staff";
import { addDays, formatFriendlyDate, formatTimeWib, todayWib, weekdayOf, wibStartOfDay } from "@/lib/datetime";
import { formatRupiah } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { BookingStatus } from "@/types/database";

export const dynamic = "force-dynamic";

const ACTIVE: BookingStatus[] = ["confirmed", "rescheduled", "completed"];

export default async function DashboardPage() {
  const staff = await requireStaff();
  const supabase = await createClient();

  const today = todayWib();
  const todayStart = wibStartOfDay(today).toISOString();
  const tomorrowStart = wibStartOfDay(addDays(today, 1)).toISOString();
  // Week = Monday..Sunday (WIB)
  const mondayOffset = (weekdayOf(today) + 6) % 7;
  const weekStart = wibStartOfDay(addDays(today, -mondayOffset)).toISOString();
  const weekEnd = wibStartOfDay(addDays(today, 7 - mondayOffset)).toISOString();
  const monthStartDate = `${today.slice(0, 7)}-01`;
  const monthStart = wibStartOfDay(monthStartDate).toISOString();
  const [y, m] = today.split("-").map(Number) as [number, number];
  const nextMonth = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
  const monthEnd = wibStartOfDay(nextMonth).toISOString();
  const now = new Date().toISOString();

  const [todayCount, weekCount, monthCount, paidThisMonth, pending, upcoming, alerts] = await Promise.all([
    supabase.from("bookings").select("id", { count: "exact", head: true }).in("booking_status", ACTIVE).gte("start_at", todayStart).lt("start_at", tomorrowStart),
    supabase.from("bookings").select("id", { count: "exact", head: true }).in("booking_status", ACTIVE).gte("start_at", weekStart).lt("start_at", weekEnd),
    supabase.from("bookings").select("id", { count: "exact", head: true }).in("booking_status", ACTIVE).gte("start_at", monthStart).lt("start_at", monthEnd),
    supabase.from("payments").select("amount").eq("status", "paid").gte("paid_at", monthStart).lt("paid_at", monthEnd),
    supabase
      .from("bookings")
      .select("id, booking_number, client_name, start_at, hold_expires_at, amount")
      .eq("booking_status", "pending_payment")
      .order("hold_expires_at", { ascending: true })
      .limit(10),
    supabase
      .from("bookings")
      .select("id, client_name, service_type, start_at, end_at")
      .in("booking_status", ["confirmed", "rescheduled"])
      .gte("end_at", now)
      .order("start_at", { ascending: true })
      .limit(8),
    supabase.from("admin_alerts").select("id, booking_id, message, created_at").is("resolved_at", null).order("created_at", { ascending: false }).limit(5),
  ]);

  const revenue = (paidThisMonth.data ?? []).reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Ringkasan</h1>
        <p className="text-muted-foreground">Halo, {staff.fullName}.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Sesi hari ini" value={todayCount.count ?? 0} icon={CalendarDays} />
        <StatCard title="Sesi minggu ini" value={weekCount.count ?? 0} icon={Users} />
        <StatCard title="Sesi bulan ini" value={monthCount.count ?? 0} icon={Users} />
        <StatCard title="Pembayaran diterima bulan ini" value={formatRupiah(revenue)} icon={CreditCard} />
      </div>

      {alerts.data && alerts.data.length > 0 && (
        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="text-base">Perlu perhatian</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {alerts.data.map((a) => (
                <li key={a.id}>
                  {a.booking_id ? (
                    <Link href={`/dashboard/booking/${a.booking_id}`} className="underline underline-offset-2">
                      {a.message}
                    </Link>
                  ) : (
                    a.message
                  )}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Hourglass className="size-4 text-earth-500" aria-hidden /> Menunggu pembayaran
            </CardTitle>
            <Button asChild variant="link" size="sm">
              <Link href="/dashboard/booking?filter=perlu-tindakan">Lihat semua</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {!pending.data || pending.data.length === 0 ? (
              <p className="text-sm text-muted-foreground">Tidak ada booking yang menunggu pembayaran.</p>
            ) : (
              <ul className="divide-y divide-border/60">
                {pending.data.map((b) => (
                  <li key={b.id}>
                    <Link href={`/dashboard/booking/${b.id}`} className="flex items-center justify-between gap-3 py-3 hover:opacity-80">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{b.client_name}</span>
                        <span className="text-xs text-muted-foreground">
                          Sesi {formatFriendlyDate(b.start_at)} {formatTimeWib(b.start_at)} · {formatRupiah(b.amount)}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-earth-700">
                        {b.hold_expires_at ? `tahan s/d ${formatTimeWib(b.hold_expires_at)}` : ""}
                      </span>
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
              <Link href="/dashboard/booking?filter=mendatang">Lihat semua</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {!upcoming.data || upcoming.data.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada sesi terkonfirmasi.</p>
            ) : (
              <ul className="divide-y divide-border/60">
                {upcoming.data.map((b) => (
                  <li key={b.id}>
                    <Link href={`/dashboard/booking/${b.id}`} className="flex items-center justify-between gap-3 py-3 hover:opacity-80">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{b.client_name}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatFriendlyDate(b.start_at)}, {formatTimeWib(b.start_at)}–{formatTimeWib(b.end_at)} WIB
                        </span>
                      </span>
                      <Badge variant={b.service_type}>{b.service_type === "online" ? "Online" : "Offline"}</Badge>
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

function StatCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between p-5">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="mt-1 text-2xl font-semibold">{value}</p>
        </div>
        <div className="flex size-10 items-center justify-center rounded-full bg-sage-100">
          <Icon className="size-5 text-sage-600" />
        </div>
      </CardContent>
    </Card>
  );
}
