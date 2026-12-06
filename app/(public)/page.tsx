import Link from "next/link";
import { CalendarCheck, ChevronRight, Clock, MapPin, Video } from "lucide-react";

import { siteConfig } from "@/config/site";
import { getActiveServices } from "@/lib/supabase/public";
import { formatRupiah } from "@/lib/utils";
import { FAQ_ITEMS } from "@/lib/content/faq";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PsychologistPhoto } from "@/components/home/psychologist-photo";

export const revalidate = 300;

const STEPS = [
  { title: "Pilih layanan", desc: "Konseling online atau tatap muka." },
  { title: "Pilih tanggal dan jam", desc: "Hanya slot yang masih kosong yang ditampilkan." },
  { title: "Isi data diri dan screening awal", desc: "Ceritakan secukupnya, sesuai kenyamananmu." },
  { title: "Bayar dan terima konfirmasi", desc: "Informasi pembayaran dikirim lewat WhatsApp, lalu booking dikonfirmasi." },
];

export default async function HomePage() {
  const services = await getActiveServices();

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-cream py-16 md:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-40">
          <div className="absolute -top-24 -left-24 size-96 rounded-full bg-sage-200 blur-3xl" />
          <div className="absolute -right-24 -bottom-24 size-96 rounded-full bg-dusty-100 blur-3xl" />
        </div>
        <div className="container-page relative grid items-center gap-10 md:grid-cols-[1.2fr_1fr] md:gap-14">
          <div>
            <p className="text-sm font-medium tracking-wide text-sage-800">
              {siteConfig.psychologistName}, {siteConfig.psychologistTitle}
            </p>
            <h1 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">{siteConfig.tagline}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Tidak semua hal harus kamu hadapi sendirian. Temukan ruang untuk bercerita, memahami diri, dan melangkah sesuai
              ritmemu.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/booking">Booking Konsultasi</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/booking">Lihat Jadwal Tersedia</Link>
              </Button>
            </div>
          </div>
          <PsychologistPhoto priority className="mx-auto w-full max-w-sm md:max-w-none" />
        </div>
      </section>

      {/* Trust */}
      <section className="border-b border-border/40 py-12">
        <ul className="container-page grid gap-6 sm:grid-cols-3">
          <TrustItem icon={Video} tone="bg-dusty-100 text-dusty-600" title="Online & offline" desc="Pilih sesuai kenyamananmu" />
          <TrustItem icon={Clock} tone="bg-sage-100 text-sage-600" title="Sekitar 60 menit per sesi" desc="Durasi konseling standar" />
          <TrustItem
            icon={CalendarCheck}
            tone="bg-earth-100 text-earth-500"
            title="Jadwal langsung terlihat"
            desc="Pilih slot kosong tanpa perlu tanya dulu"
          />
        </ul>
      </section>

      {/* Psychologist intro */}
      <section className="py-16 md:py-20">
        <div className="container-page max-w-3xl text-center">
          <Badge className="mb-4">Psikolog</Badge>
          <h2 className="font-serif text-2xl md:text-3xl">{siteConfig.psychologistName}</h2>
          <p className="mt-1 text-muted-foreground">{siteConfig.psychologistTitle}</p>
          <blockquote className="mt-6 font-serif text-xl leading-relaxed text-sage-800 italic">
            “{siteConfig.philosophy}”
          </blockquote>
          <ul className="mt-6 flex flex-wrap justify-center gap-2" aria-label="Bidang yang didampingi">
            {siteConfig.focusAreas.map((area) => (
              <li key={area}>
                <Badge variant="outline">{area}</Badge>
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" className="mt-8">
            <Link href="/tentang">
              Kenal Lebih Dekat
              <ChevronRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Services */}
      <section className="border-t border-border/40 bg-cream py-16">
        <div className="container-page">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-serif text-2xl md:text-3xl">Layanan</h2>
            <p className="mt-3 text-muted-foreground">Konseling individual secara online atau tatap muka.</p>
          </div>
          {services && services.length > 0 ? (
            <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
              {services.map((svc) => (
                <Card key={svc.id}>
                  <CardContent className="flex h-full flex-col p-6">
                    <div className="flex items-start justify-between">
                      <Badge variant={svc.type}>{svc.type === "online" ? "Online" : "Offline"}</Badge>
                      {svc.type === "online" ? (
                        <Video className="size-5 text-dusty-600" aria-hidden />
                      ) : (
                        <MapPin className="size-5 text-sage-600" aria-hidden />
                      )}
                    </div>
                    <h3 className="mt-3 text-lg font-semibold">{svc.name}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{svc.description}</p>
                    <p className="mt-4">
                      <span className="text-xl font-semibold">{formatRupiah(svc.price)}</span>
                      <span className="text-sm text-muted-foreground"> / {svc.duration_minutes} menit</span>
                    </p>
                    <Button asChild className="mt-5 w-full">
                      <Link href={`/booking?service=${svc.slug}`}>
                        {svc.type === "online" ? "Pilih Konseling Online" : "Pilih Konseling Offline"}
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p className="mt-10 text-center text-sm text-muted-foreground">
              Informasi layanan sedang tidak dapat dimuat.{" "}
              <Link href="/layanan" className="underline">
                Coba buka halaman layanan
              </Link>
              .
            </p>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 md:py-20">
        <div className="container-page">
          <h2 className="text-center font-serif text-2xl md:text-3xl">Cara Booking</h2>
          <ol className="mx-auto mt-10 grid max-w-4xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item, i) => (
              <li key={item.title} className="rounded-2xl border bg-card p-5">
                <span className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {i + 1}
                </span>
                <p className="mt-3 font-medium">{item.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ preview */}
      <section className="border-t border-border/40 py-16">
        <div className="container-page max-w-2xl">
          <h2 className="text-center font-serif text-2xl md:text-3xl">Pertanyaan Umum</h2>
          <Accordion type="single" collapsible className="mt-8">
            {FAQ_ITEMS.slice(0, 4).map((item, i) => (
              <AccordionItem key={item.question} value={`faq-${i}`}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <div className="mt-6 text-center">
            <Button asChild variant="link">
              <Link href="/faq">Lihat semua pertanyaan</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t border-border/40 bg-sage-50 py-16">
        <div className="container-page text-center">
          <h2 className="font-serif text-2xl md:text-3xl">Mulai dari satu langkah kecil.</h2>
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

function TrustItem({
  icon: Icon,
  tone,
  title,
  desc,
}: {
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
  title: string;
  desc: string;
}) {
  return (
    <li className="flex items-center gap-3">
      <span className={`flex size-11 shrink-0 items-center justify-center rounded-full ${tone}`}>
        <Icon className="size-5" />
      </span>
      <span>
        <span className="block font-medium">{title}</span>
        <span className="text-sm text-muted-foreground">{desc}</span>
      </span>
    </li>
  );
}
