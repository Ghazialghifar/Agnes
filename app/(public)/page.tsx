import Link from "next/link";
import { ArrowRight, Flower2, Leaf, Lock, MessageCircleHeart } from "lucide-react";

import { siteConfig } from "@/config/site";
import { getActiveServices } from "@/lib/supabase/public";
import { FAQ_ITEMS } from "@/lib/content/faq";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { PsychologistPhoto } from "@/components/home/psychologist-photo";
import { ServiceCard } from "@/components/home/service-card";

export const revalidate = 300;

const CONCERNS = [
  "pikiran yang tak kunjung tenang di malam hari",
  "lelah yang sulit dijelaskan",
  "hubungan yang sedang renggang",
  "bimbang di usia dua puluhan",
  "rasa kurang berharga",
  "tekanan kuliah & pekerjaan",
  "luka dalam keluarga",
  "sulit kembali percaya",
];

const STEPS = [
  { emoji: "🌷", title: "Pilih layanan", desc: "Video call, chat, tatap muka, atau konseling pasangan, mana yang paling nyaman untukmu." },
  { emoji: "🤍", title: "Berkenalan singkat", desc: "Cukup isi data diri yang benar-benar dibutuhkan." },
  { emoji: "💭", title: "Bercerita secukupnya", desc: "Gambaran awal yang hanya dibaca oleh psikolog." },
  { emoji: "🕊️", title: "Atur jadwal lewat WhatsApp", desc: "Kita sepakati waktu dan pembayaran, lalu sesi pun dimulai." },
];

export default async function HomePage() {
  const services = await getActiveServices();

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-peach-50 via-background to-background pt-8 pb-14 md:pt-16 md:pb-24">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -left-20 size-64 animate-float-slow rounded-full bg-peach-100 blur-3xl md:size-96" />
          <div className="absolute top-24 -right-20 size-64 animate-float rounded-full bg-lilac-100 blur-3xl md:size-96" />
          <div className="absolute -bottom-24 left-1/4 size-56 animate-float-slow rounded-full bg-butter-100 blur-3xl md:size-80" />
        </div>

        <div className="container-page relative grid items-center gap-10 md:grid-cols-[1.1fr_1fr] md:gap-14">
          <div className="min-w-0">
            <span className="sticker bg-card text-peach-800">
              <Flower2 className="size-3.5 shrink-0" aria-hidden /> Didampingi langsung oleh psikolog
            </span>
            <h1 className="mt-5 font-serif text-[2.1rem] leading-[1.12] font-semibold sm:text-5xl md:text-6xl">
              Setiap rasa layak didengar, <em className="text-primary">termasuk rasamu.</em>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Sebuah ruang yang tenang dan aman untuk bercerita, mengenali diri, dan bertumbuh dengan ritmemu sendiri,
              ditemani {siteConfig.callName} ({siteConfig.psychologistName}, {siteConfig.psychologistTitle}).
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/booking">
                  Mulai Konsultasi <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                <Link href="/ruang-jeda">
                  <Leaf className="size-4" /> Singgah di Ruang Jeda
                </Link>
              </Button>
            </div>
            <p className="mt-5 flex items-start gap-2 text-sm text-muted-foreground">
              <Lock className="mt-0.5 size-4 shrink-0" aria-hidden /> Ceritamu dijaga penuh kerahasiaan, tanpa penghakiman.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[19rem] sm:max-w-sm md:max-w-none">
            <PsychologistPhoto priority className="rounded-[2.5rem]" />
            <span className="sticker absolute -bottom-3 left-3 bg-mint-100 text-mint-800">🌱 Online & tatap muka</span>
            <span className="sticker absolute -top-3 right-3 bg-lilac-100 text-lilac-800">💬 Bisa lewat chat</span>
          </div>
        </div>
      </section>

      {/* Concerns marquee */}
      <section aria-label="Hal yang sering diceritakan" className="border-y border-peach-100 bg-peach-50 py-4 text-peach-800">
        <div className="flex overflow-hidden">
          <ul className="flex shrink-0 animate-marquee gap-8 pr-8 whitespace-nowrap motion-reduce:animate-none">
            {[...CONCERNS, ...CONCERNS].map((c, i) => (
              <li key={i} aria-hidden={i >= CONCERNS.length} className="font-serif text-base italic sm:text-lg">
                ✿ {c}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Ruang Jeda teaser */}
      <section className="py-14 md:py-20">
        <div className="container-page">
          <div className="grid items-center gap-8 rounded-[2rem] bg-gradient-to-br from-lilac-50 to-peach-50 p-5 sm:p-7 md:grid-cols-[1.2fr_1fr] md:rounded-[2.5rem] md:p-12">
            <div>
              <span className="sticker bg-card text-lilac-800">🌿 Ruang untuk singgah</span>
              <h2 className="mt-4 font-serif text-[1.75rem] leading-tight font-semibold sm:text-3xl md:text-4xl">
                Bagaimana kabar hatimu hari ini?
              </h2>
              <p className="mt-3 text-muted-foreground">
                Singgah sejenak di <strong className="text-foreground">Ruang Jeda</strong>, check-in perasaan selama satu menit.
                Kenali emosimu, pahami mengapa ia hadir, lalu temukan latihan kecil yang menenangkan, dari napas 4-2-6 hingga
                grounding 5-4-3-2-1. Tanpa login, tanpa ada yang disimpan.
              </p>
              <Button asChild className="mt-6 w-full sm:w-auto">
                <Link href="/ruang-jeda">Singgah di Ruang Jeda</Link>
              </Button>
            </div>
            <ul className="grid grid-cols-4 gap-2 text-center text-2xl sm:text-3xl" aria-hidden>
              {["😰", "🌀", "🌧️", "🫠", "😤", "🫥", "🫂", "🙂"].map((e) => (
                <li key={e} className="flex aspect-square items-center justify-center rounded-2xl bg-card/90 shadow-soft">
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
              <h2 className="font-serif text-[1.75rem] font-semibold sm:text-3xl md:text-4xl">Layanan & harga</h2>
              <p className="mt-2 text-muted-foreground">Harga jelas sejak awal, agar kamu bisa memilih dengan tenang.</p>
            </div>
            <Button asChild variant="link">
              <Link href="/layanan">Lihat detail semua layanan</Link>
            </Button>
          </div>
          {services && services.length > 0 ? (
            <div className="-mx-4 mt-8 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
              {services.map((s) => (
                <div key={s.id} className="w-[85%] max-w-xs shrink-0 snap-start sm:w-auto sm:max-w-none">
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
      <section className="bg-butter-50 py-14 md:py-20">
        <div className="container-page">
          <h2 className="font-serif text-[1.75rem] font-semibold sm:text-3xl md:text-4xl">Empat langkah kecil untuk memulai</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-3xl border border-border/70 bg-card p-5 shadow-soft">
                <div className="flex items-center justify-between">
                  <span className="text-3xl" aria-hidden>
                    {s.emoji}
                  </span>
                  <span className="font-serif text-4xl font-semibold text-peach-200 italic">0{i + 1}</span>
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
          <span className="sticker bg-peach-100 text-peach-800">Mengenal lebih dekat</span>
          <h2 className="mt-4 font-serif text-[1.75rem] font-semibold sm:text-3xl md:text-4xl">{siteConfig.psychologistName}</h2>
          <p className="mt-1 text-muted-foreground">
            {siteConfig.psychologistTitle} · akrab disapa {siteConfig.callName}
          </p>
          <blockquote className="mt-6">
            <p className="font-serif text-xl leading-snug text-peach-800 italic sm:text-2xl">“{siteConfig.philosophy}”</p>
            <p className="mt-2 text-sm text-muted-foreground italic">{siteConfig.philosophyOriginal}</p>
          </blockquote>
          <ul className="mt-6 flex flex-wrap justify-center gap-2" aria-label="Bidang yang didampingi">
            {siteConfig.focusAreas.map((a) => (
              <li key={a} className="rounded-full bg-lilac-50 px-3 py-1.5 text-sm text-lilac-800">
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
          <h2 className="text-center font-serif text-[1.75rem] font-semibold sm:text-3xl">Yang sering ditanyakan</h2>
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
          <div className="rounded-[2rem] bg-gradient-to-br from-peach-100 via-lilac-100 to-butter-100 px-5 py-12 text-center text-peach-800 md:rounded-[2.5rem] md:py-16">
            <MessageCircleHeart className="mx-auto size-10" aria-hidden />
            <h2 className="mt-4 font-serif text-[1.75rem] font-semibold sm:text-3xl md:text-4xl">Langkah kecil pun sudah berarti.</h2>
            <p className="mx-auto mt-3 max-w-md text-foreground/80">
              Kamu tidak perlu menunggu semuanya terasa berat untuk boleh bercerita. Ruang ini selalu terbuka untukmu.
            </p>
            <Button asChild size="lg" className="mt-7 w-full sm:w-auto">
              <Link href="/booking">Mulai Konsultasi</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
