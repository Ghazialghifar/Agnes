import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Video,
  MapPin,
  Clock,
  CalendarCheck,
  ShieldCheck,
  HeartHandshake,
  Sparkles,
  ChevronRight,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-cream py-16 md:py-24">
        <div className="container-page relative z-10">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="font-serif text-3xl leading-tight sm:text-4xl md:text-5xl">
              Ruang Aman untuk Memahami Diri dan Bertumbuh
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground md:text-xl">
              Tidak semua hal harus kamu hadapi sendirian. Temukan ruang untuk bercerita, memahami diri, dan
              melangkah sesuai ritmemu.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/booking">Booking Konsultasi</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/layanan">Lihat Jadwal</Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="absolute inset-0 -z-10 opacity-30">
          <div className="absolute -left-20 -top-20 size-96 rounded-full bg-sage-200 blur-3xl" />
          <div className="absolute -bottom-20 -right-20 size-96 rounded-full bg-dusty-200 blur-3xl" />
        </div>
      </section>

      {/* Trust */}
      <section className="border-b border-border/40 py-12">
        <div className="container-page">
          <ul className="grid gap-6 sm:grid-cols-3">
            <li className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sage-100">
                <Video className="size-5 text-sage-600" />
              </div>
              <div>
                <p className="font-medium">Online & Offline</p>
                <p className="text-sm text-muted-foreground">Pilih sesuai kenyamananmu</p>
              </div>
            </li>
            <li className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-dusty-100">
                <Clock className="size-5 text-dusty-600" />
              </div>
              <div>
                <p className="font-medium">±60 menit per sesi</p>
                <p className="text-sm text-muted-foreground">Durasi konseling standar</p>
              </div>
            </li>
            <li className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-earth-100">
                <CalendarCheck className="size-5 text-earth-500" />
              </div>
              <div>
                <p className="font-medium">Booking otomatis</p>
                <p className="text-sm text-muted-foreground">Konfirmasi instan via email</p>
              </div>
            </li>
          </ul>
        </div>
      </section>

      {/* Psychologist intro */}
      <section className="py-16 md:py-20">
        <div className="container-page">
          <div className="grid items-center gap-10 md:grid-cols-2 md:gap-14">
            <div className="order-2 md:order-1">
              <Badge variant="default" className="mb-4">
                Psikolog
              </Badge>
              <h2 className="font-serif text-2xl md:text-3xl">Gusniar Octora Azhari</h2>
              <p className="mt-1 text-muted-foreground">M.Psi., Psikolog</p>
              <p className="mt-5 leading-relaxed text-muted-foreground italic">
                "Healing isn't becoming someone new, it's coming home to yourself."
              </p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {["Kecemasan", "Depresi", "Gangguan penyesuaian", "Trauma keluarga", "Konflik pasangan"].map((area) => (
                  <li key={area}>
                    <Badge variant="outline">{area}</Badge>
                  </li>
                ))}
              </ul>
              <Button asChild variant="outline" className="mt-6">
                <Link href="/tentang">
                  Kenal Lebih Dekat
                  <ChevronRight className="size-4" />
                </Link>
              </Button>
            </div>
            <div className="order-1 md:order-2">
              <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-muted">
                <img 
                  src="https://ik.imagekit.io/bvy564cc0/Agnes.HEIC?updatedAt=1782791671705" 
                  alt="Gusniar Octora Azhari, M.Psi., Psikolog"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="border-t border-border/40 bg-cream py-16">
        <div className="container-page">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-serif text-2xl md:text-3xl">Pilih Layanan</h2>
            <p className="mt-3 text-muted-foreground">
              Konseling individual secara online atau tatap muka, sesuai kebutuhanmu.
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <ServiceCard
              type="online"
              title="Konseling Online"
              description="Sesi konseling melalui video meeting dari tempat yang nyaman bagimu."
              price="Rp150.000"
              duration="60 menit"
            />
            <ServiceCard
              type="offline"
              title="Konseling Offline"
              description="Sesi konseling tatap muka dalam ruang yang privat dan nyaman."
              price="Rp150.000"
              duration="60 menit"
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 md:py-20">
        <div className="container-page">
          <h2 className="text-center font-serif text-2xl md:text-3xl">Cara Booking</h2>
          <ol className="mx-auto mt-10 max-w-2xl space-y-6">
            {[
              { step: 1, title: "Pilih layanan", desc: "Konseling online atau offline." },
              { step: 2, title: "Pilih tanggal dan jam", desc: "Lihat jadwal yang tersedia secara langsung." },
              { step: 3, title: "Isi identitas dan screening", desc: "Ceritakan kebutuhan konsultasimu." },
              { step: 4, title: "Bayar dan terima konfirmasi", desc: "Pembayaran aman via Midtrans." },
            ].map((item) => (
              <li key={item.step} className="flex gap-4">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sage-600 text-sm font-semibold text-white">
                  {item.step}
                </div>
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border/40 bg-sage-50 py-16">
        <div className="container-page text-center">
          <h2 className="font-serif text-2xl md:text-3xl">Mulai dari satu langkah kecil</h2>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            Pilih waktu yang nyaman untukmu dan ajukan sesi konsultasi melalui sistem booking online.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link href="/booking">Booking Konsultasi</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

function ServiceCard({
  type,
  title,
  description,
  price,
  duration,
}: {
  type: "online" | "offline";
  title: string;
  description: string;
  price: string;
  duration: string;
}) {
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-6">
        <Badge variant={type === "online" ? "online" : "offline"} className="mb-4">
          {type === "online" ? "Online" : "Offline"}
        </Badge>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
        <div className="mt-4 flex items-baseline gap-2">
          <span className="text-xl font-semibold">{price}</span>
          <span className="text-sm text-muted-foreground">/ {duration}</span>
        </div>
        <Button asChild className="mt-5 w-full">
          <Link href={`/booking?service=${type === "online" ? "konseling-online" : "konseling-offline"}`}>
            Pilih Layanan
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
