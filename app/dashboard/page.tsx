import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Users, Clock, CreditCard } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();

  // Get stats
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
  const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString();

  const [{ count: todayBookings }, { count: monthBookings }, { data: monthPayments }] = await Promise.all([
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .gte("start_at", todayStart)
      .lt("start_at", todayEnd)
      .in("booking_status", ["confirmed", "rescheduled"]),
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .gte("start_at", new Date(today.getFullYear(), today.getMonth(), 1).toISOString())
      .in("booking_status", ["confirmed", "rescheduled", "completed"]),
    supabase
      .from("payments")
      .select("amount")
      .eq("status", "paid")
      .gte("paid_at", new Date(today.getFullYear(), today.getMonth(), 1).toISOString()),
  ]);

  const monthRevenue = monthPayments?.reduce((sum, p) => sum + p.amount, 0) ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground">Selamat datang kembali.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Sesi Hari Ini"
          value={todayBookings ?? 0}
          icon={CalendarDays}
          description="Booking terkonfirmasi"
        />
        <StatCard
          title="Sesi Bulan Ini"
          value={monthBookings ?? 0}
          icon={Users}
          description="Total konsultasi"
        />
        <StatCard
          title="Pendapatan Bulan Ini"
          value={new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(monthRevenue)}
          icon={CreditCard}
          description="Pembayaran dikonfirmasi"
        />
        <StatCard
          title="Jam Kerja"
          value="10.00 – 18.00"
          icon={Clock}
          description="WIB"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Segera</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Tidak ada sesi dalam waktu dekat.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="mt-1 text-2xl font-semibold">{value}</p>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
          <div className="flex size-10 items-center justify-center rounded-full bg-sage-100">
            <Icon className="size-5 text-sage-600" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
