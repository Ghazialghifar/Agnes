import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { siteConfig } from "@/config/site";
import { getActiveServices } from "@/lib/supabase/public";
import { FAQ_ITEMS } from "@/lib/content/faq";
import { FOCUS_AREAS, FOCUS_AREAS_INTRO } from "@/lib/content/focus-areas";
import { FEELINGS } from "@/lib/content/ruang-jeda";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { PsychologistPhoto } from "@/components/home/psychologist-photo";
import { ServiceCard } from "@/components/home/service-card";

export const revalidate = 300;

const STEPS = [
  { title: "Pilih layanan", desc: "Video call, chat, tatap muka, atau konseling pranikah dan pernikahan." },
  { title: "Isi data diri", desc: "Nama, usia, domisili, dan beberapa hal sederhana tentang dirimu." },
  { title: "Ceritakan keluhanmu", desc: "Delapan pertanyaan singkat yang hanya dibaca oleh psikolog." },
  { title: "Sepakati jadwal", desc: "Lanjut ke WhatsApp untuk menyepakati waktu dan pembayaran." },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-xs font-semibold tracking-[0.12em] text-peach-800 uppercase">{children}</p>;
}

export default async function HomePage() {
  const services = await getActiveServices();

  return (
    <div className="flex flex-col">
      {/* Hero: no own background, it shares the layout's soft gradient with the header. */}
      <section className="pt-6 pb-16 md:pt-12 md:pb-24">
        <div className="container-page grid items-center gap-10 md:grid-cols-[1.1fr_1fr] md:gap-14">
          <div className="min-w-0">
            <Eyebrow>Konseling online & tatap muka</Eyebrow>
            <h1 className="mt-5 font-serif text-[2.2rem] leading-[1.12] font-semibold sm:text-5xl md:text-6xl">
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
              <Button asChild size="lg" variant="outline" className="w-full bg-card/70 sm:w-auto">
                <Link href="/ruang-jeda">Singgah di Ruang Jeda</Link>
              </Button>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">Ceritamu dijaga penuh kerahasiaan, tanpa penghakiman.</p>
          </div>

          <figure className="mx-auto w-full max-w-[20rem] border-l border-peach-200 pl-4 sm:max-w-sm md:max-w-none md:pl-6">
            <PsychologistPhoto priority className="rounded-[1.25rem] shadow-none ring-0" />
            <figcaption className="mt-4 border-t border-border/70 pt-3">
              <span className="block font-serif text-base leading-tight">{siteConfig.psychologistName}</span>
              <span className="mt-1 block text-xs text-muted-foreground">{siteConfig.psychologistTitle}</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Area pendampingan */}
      <section className="py-14 md:py-20">
        <div className="container-page">
          <div className="max-w-2xl">
            <Eyebrow>Area pendampingan</Eyebrow>
            <h2 className="mt-3 font-serif text-[1.75rem] leading-tight font-semibold sm:text-3xl md:text-4xl">
              Hal-hal yang dapat kita bicarakan bersama
            </h2>
            <p className="mt-3 text-muted-foreground">{FOCUS_AREAS_INTRO}</p>
          </div>
          <ol className="mt-10 grid gap-x-10 border-t border-border/70 sm:grid-cols-2">
            {FOCUS_AREAS.map((a, i) => (
              <li key={a.id} className="flex items-baseline gap-4 border-b border-border/70 py-4">
                <span className="w-7 shrink-0 font-serif text-sm text-peach-600 italic">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[15px] leading-snug">{a.title}</span>
              </li>
            ))}
          </ol>
          <Button asChild variant="link" className="mt-6">
            <Link href="/tentang#area-pendampingan">
              Lihat rincian setiap area <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Ruang Jeda teaser */}
      <section className="pb-14 md:pb-20">
        <div className="container-page">
          <div className="grid items-center gap-10 border-y border-border bg-lilac-50/45 py-10 md:grid-cols-[1.1fr_1fr] md:px-8 md:py-14">
            <div className="px-1 sm:px-6 md:px-0">
              <Eyebrow>Ruang Jeda</Eyebrow>
              <h2 className="mt-3 font-serif text-[1.75rem] leading-tight font-semibold sm:text-3xl md:text-4xl">
                Bagaimana kabar hatimu hari ini?
              </h2>
              <p className="mt-3 text-muted-foreground">
                Singgah sejenak untuk check-in perasaan selama satu menit. Kenali emosimu, pahami mengapa ia hadir, lalu
                temukan latihan kecil yang menenangkan. Tanpa login, tanpa ada yang disimpan.
              </p>
              <Button asChild className="mt-6 w-full sm:w-auto">
                <Link href="/ruang-jeda">Singgah di Ruang Jeda</Link>
              </Button>
            </div>
            <div aria-hidden className="border-l border-lilac-200 pl-6 md:pl-10">
              <p className="font-serif text-lg leading-snug italic">Hari ini, hatimu terasa lebih dekat dengan…</p>
              <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-0">
                {FEELINGS.map((f) => (
                  <li key={f.id} className="border-b border-border/70 py-2.5 text-sm text-muted-foreground">
                    {f.label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="pb-14 md:pb-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>Layanan</Eyebrow>
              <h2 className="mt-3 font-serif text-[1.75rem] font-semibold sm:text-3xl md:text-4xl">Layanan & harga</h2>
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
          <Eyebrow>Cara memulai</Eyebrow>
          <h2 className="mt-3 font-serif text-[1.75rem] font-semibold sm:text-3xl md:text-4xl">Empat langkah kecil untuk memulai</h2>
          <ol className="mt-8 grid border-t border-butter-200 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-b border-butter-200 py-6 sm:px-5 lg:border-r lg:border-b-0 lg:first:pl-0 lg:last:border-r-0">
                <span className="font-serif text-xl text-peach-500 italic">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-4 font-semibold">{s.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Psychologist */}
      <section className="py-14 md:py-20">
        <div className="container-page max-w-3xl text-center">
          <Eyebrow>Mengenal lebih dekat</Eyebrow>
          <h2 className="mt-4 font-serif text-[1.75rem] font-semibold sm:text-3xl md:text-4xl">{siteConfig.psychologistName}</h2>
          <p className="mt-1 text-muted-foreground">
            {siteConfig.psychologistTitle} · akrab disapa {siteConfig.callName}
          </p>
          <blockquote className="mt-6">
            <p className="font-serif text-xl leading-snug text-peach-800 italic sm:text-2xl">“{siteConfig.philosophy}”</p>
            <p className="mt-2 text-sm text-muted-foreground italic">{siteConfig.philosophyOriginal}</p>
          </blockquote>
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
      <section className="border-y border-peach-200 bg-peach-50 py-14 md:py-20">
        <div className="container-page grid items-end gap-6 md:grid-cols-[1fr_auto]">
          <div>
            <h2 className="font-serif text-[1.75rem] font-semibold text-peach-800 sm:text-3xl md:text-4xl">
              Kamu boleh mulai sebelum semuanya terasa berat.
            </h2>
            <p className="mt-3 max-w-xl text-foreground/75">
              Isi formulir singkat terlebih dahulu. Jadwal sesi akan disepakati langsung bersama Bu Agnes melalui WhatsApp.
            </p>
          </div>
          <Button asChild size="lg" className="w-full md:w-auto">
            <Link href="/booking">Mulai Konsultasi</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
