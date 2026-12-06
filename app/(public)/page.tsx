import Link from "next/link";
import { ArrowRight, Leaf, Lock, MessageCircleHeart, Sparkles } from "lucide-react";

import { siteConfig } from "@/config/site";
import { getActiveServices } from "@/lib/supabase/public";
import { FAQ_ITEMS } from "@/lib/content/faq";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { PsychologistPhoto } from "@/components/home/psychologist-photo";
import { ServiceCard } from "@/components/home/service-card";

export const revalidate = 300;

const CONCERNS = [
  "overthinking tiap malam",
  "capek tapi nggak tahu kenapa",
  "hubungan lagi nggak baik-baik aja",
  "quarter life crisis",
  "insecure sama diri sendiri",
  "tekanan kuliah & kerja",
  "konflik sama keluarga",
  "susah percaya orang lagi",
];

const STEPS = [
  { emoji: "🌿", title: "Pilih layanan", desc: "Video call, chat, tatap muka, atau konseling pasangan." },
  { emoji: "🪪", title: "Kenalan singkat", desc: "Isi data diri yang dibutuhkan saja." },
  { emoji: "💭", title: "Cerita secukupnya", desc: "Gambaran awal yang hanya dibaca psikolog." },
  { emoji: "💬", title: "Atur jadwal di WhatsApp", desc: "Cocokkan waktu dan pembayaran, lalu sesi dimulai." },
];

export default async function HomePage() {
  const services = await getActiveServices();

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden pt-8 pb-14 md:pt-16 md:pb-24">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 -left-24 size-96 animate-float-slow rounded-full bg-mint-100 blur-3xl" />
          <div className="absolute top-20 -right-24 size-96 animate-float rounded-full bg-lilac-100 blur-3xl" />
          <div className="absolute -bottom-32 left-1/3 size-80 animate-float-slow rounded-full bg-peach-100 blur-3xl" />
        </div>

        <div className="container-page relative grid items-center gap-10 md:grid-cols-[1.15fr_1fr] md:gap-14">
          <div>
            <span className="sticker -rotate-2 bg-butter-100 text-butter-800">
              <Sparkles className="size-3.5" aria-hidden /> Ngobrol langsung dengan psikolog, bukan bot
            </span>
            <h1 className="mt-5 font-serif text-[2.6rem] leading-[1.05] font-bold md:text-6xl">
              Nggak apa-apa kok, <span className="relative whitespace-nowrap text-primary">nggak baik-baik aja.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Ruang aman buat cerita, memahami diri, dan bertumbuh sesuai ritmemu. Bareng {siteConfig.callName} (
              {siteConfig.psychologistName}, {siteConfig.psychologistTitle}).
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/booking">
                  Mulai Konsultasi <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/ruang-jeda">
                  <Leaf className="size-4" /> Coba Ruang Jeda dulu
                </Link>
              </Button>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
              <Lock className="size-4" aria-hidden /> Ceritamu hanya dibaca psikolog. Tanpa penghakiman.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-sm md:max-w-none">
            <PsychologistPhoto priority className="rounded-[2.5rem] border-2 border-foreground/90 shadow-[6px_6px_0_0_var(--foreground)]" />
            <span className="sticker absolute -bottom-4 -left-2 rotate-3 bg-mint-100 text-mint-800 md:-left-6">
              🌱 Online & tatap muka
            </span>
            <span className="sticker absolute -top-3 -right-1 -rotate-6 bg-lilac-100 text-lilac-800">💬 Bisa via chat</span>
          </div>
        </div>
      </section>

      {/* Concerns marquee */}
      <section aria-label="Hal yang sering diceritakan" className="border-y border-foreground/10 bg-foreground py-4 text-background">
        <div className="flex overflow-hidden">
          <ul className="flex shrink-0 animate-marquee gap-8 pr-8 whitespace-nowrap motion-reduce:animate-none">
            {[...CONCERNS, ...CONCERNS].map((c, i) => (
              <li key={i} aria-hidden={i >= CONCERNS.length} className="font-serif text-lg font-semibold">
                ✦ {c}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Ruang Jeda teaser */}
      <section className="py-14 md:py-20">
        <div className="container-page">
          <div className="grid items-center gap-8 rounded-[2.5rem] bg-lilac-50 p-7 md:grid-cols-[1.2fr_1fr] md:p-12">
            <div>
              <span className="sticker rotate-1 bg-card">✨ Fitur khusus</span>
              <h2 className="mt-4 font-serif text-3xl font-bold md:text-4xl">Lagi ngerasa apa hari ini?</h2>
              <p className="mt-3 text-muted-foreground">
                Coba <strong className="text-foreground">Ruang Jeda</strong>: check-in perasaan 1 menit. Pilih emosimu, dapat
                penjelasan singkat kenapa itu wajar, lalu latihan kecil yang cocok, dari napas 4-2-6 sampai grounding 5-4-3-2-1.
                Tanpa login, tanpa disimpan.
              </p>
              <Button asChild className="mt-6">
                <Link href="/ruang-jeda">Masuk Ruang Jeda</Link>
              </Button>
            </div>
            <ul className="grid grid-cols-4 gap-2 text-center text-3xl" aria-hidden>
              {["😰", "🌀", "🌧️", "🫠", "😤", "🫥", "🫂", "🙂"].map((e) => (
                <li key={e} className="flex aspect-square items-center justify-center rounded-2xl bg-card shadow-soft">
                  {e}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="pb-14 md:pb-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-3xl font-bold md:text-4xl">Layanan & harga</h2>
              <p className="mt-2 text-muted-foreground">Transparan dari awal. Pilih yang paling cocok buat kamu.</p>
            </div>
            <Button asChild variant="link">
              <Link href="/layanan">Lihat detail semua layanan</Link>
            </Button>
          </div>
          {services && services.length > 0 ? (
            <div className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
              {services.map((s) => (
                <div key={s.id} className="w-[82%] shrink-0 snap-start sm:w-auto">
                  <ServiceCard service={s} />
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-8 text-sm text-muted-foreground">
              Info layanan sedang tidak dapat dimuat.{" "}
              <Link href="/layanan" className="underline">
                Coba buka halaman Layanan & Harga
              </Link>
              .
            </p>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-mint-50 py-14 md:py-20">
        <div className="container-page">
          <h2 className="font-serif text-3xl font-bold md:text-4xl">Cara mulai, cuma 4 langkah</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-3xl border border-border/70 bg-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-3xl" aria-hidden>
                    {s.emoji}
                  </span>
                  <span className="font-serif text-4xl font-bold text-mint-200">0{i + 1}</span>
                </div>
                <p className="mt-3 font-semibold">{s.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Psychologist */}
      <section className="py-14 md:py-20">
        <div className="container-page max-w-3xl text-center">
          <span className="sticker -rotate-1 bg-peach-100 text-peach-800">Kenalan dulu</span>
          <h2 className="mt-4 font-serif text-3xl font-bold md:text-4xl">{siteConfig.psychologistName}</h2>
          <p className="mt-1 text-muted-foreground">
            {siteConfig.psychologistTitle} · dipanggil {siteConfig.callName}
          </p>
          <blockquote className="mt-6 font-serif text-2xl leading-snug font-semibold text-mint-800">“{siteConfig.philosophy}”</blockquote>
          <ul className="mt-6 flex flex-wrap justify-center gap-2" aria-label="Bidang yang didampingi">
            {siteConfig.focusAreas.map((a) => (
              <li key={a} className="rounded-full border border-border bg-card px-3 py-1.5 text-sm">
                {a}
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" className="mt-8">
            <Link href="/tentang">Lihat profil psikolog</Link>
          </Button>
        </div>
      </section>

      {/* FAQ preview */}
      <section className="pb-14 md:pb-20">
        <div className="container-page max-w-2xl">
          <h2 className="text-center font-serif text-3xl font-bold">Yang sering ditanyain</h2>
          <Accordion type="single" collapsible className="mt-6">
            {FAQ_ITEMS.slice(0, 4).map((item, i) => (
              <AccordionItem key={item.question} value={`faq-${i}`}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <div className="mt-4 text-center">
            <Button asChild variant="link">
              <Link href="/faq">Lihat semua tanya jawab</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="pb-14 md:pb-20">
        <div className="container-page">
          <div className="rounded-[2.5rem] bg-primary px-6 py-12 text-center text-primary-foreground md:py-16">
            <MessageCircleHeart className="mx-auto size-10" aria-hidden />
            <h2 className="mt-4 font-serif text-3xl font-bold md:text-4xl">Mulai dari satu langkah kecil.</h2>
            <p className="mx-auto mt-3 max-w-md opacity-90">
              Kamu nggak harus menunggu semuanya jadi berat dulu untuk boleh cerita.
            </p>
            <Button asChild size="lg" className="mt-7 bg-butter-100 text-butter-800 hover:bg-butter-200">
              <Link href="/booking">Mulai Konsultasi</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
