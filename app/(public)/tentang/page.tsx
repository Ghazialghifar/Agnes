import type { Metadata } from "next";
import Link from "next/link";

import { siteConfig, whatsappLink } from "@/config/site";
import { HELP_WHATSAPP_MESSAGE } from "@/lib/booking/whatsapp";
import {
  FOCUS_AREAS,
  FOCUS_AREAS_CLOSING,
  FOCUS_AREAS_INTRO,
  MARRIAGE_SERVICE_NOTE,
} from "@/lib/content/focus-areas";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { PsychologistPhoto } from "@/components/home/psychologist-photo";

export const metadata: Metadata = {
  title: "Profil Psikolog",
  description: `Kenal lebih dekat dengan ${siteConfig.psychologistName}, ${siteConfig.psychologistTitle}.`,
  alternates: { canonical: "/tentang" },
};

const VALUES = [
  { title: "Mendengar dengan empati", desc: "Mendengarkan untuk memahami, bukan untuk menilai." },
  { title: "Tanpa penghakiman", desc: "Apa pun ceritamu, kamu diterima sepenuhnya, apa adanya." },
  { title: "Menjaga kerahasiaan", desc: "Setiap cerita diperlakukan dengan hati-hati dan dijaga kerahasiaannya." },
  { title: "Mengikuti ritmemu", desc: "Arah sesi mengikuti tujuan dan kesiapanmu, tanpa terburu-buru." },
];

export default function TentangPage() {
  const s = siteConfig;
  const wa = whatsappLink(HELP_WHATSAPP_MESSAGE);

  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-4xl">
          <p className="text-[11px] font-semibold tracking-[0.28em] text-peach-800 uppercase">Profil psikolog</p>
          <h1 className="sr-only">Profil {s.psychologistName}</h1>

          <div className="mt-6 grid items-start gap-8 md:grid-cols-[300px_1fr] md:gap-10">
            <PsychologistPhoto priority className="mx-auto w-full max-w-[19rem] md:max-w-none" />

            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-[1.75rem] font-semibold sm:text-3xl md:text-4xl">{s.psychologistName}</h2>
                <p className="mt-1 text-muted-foreground">
                  {s.psychologistTitle} · akrab disapa {s.callName}
                </p>
                {s.licenseNumber && <p className="mt-1 text-sm text-muted-foreground">Izin praktik: {s.licenseNumber}</p>}
              </div>

              <blockquote className="border-l-2 border-peach-300 py-2 pl-5">
                <p className="font-serif text-lg leading-snug text-peach-800 italic sm:text-xl">“{s.philosophy}”</p>
                <p className="mt-2 text-sm text-muted-foreground italic">{s.philosophyOriginal}</p>
              </blockquote>

              {s.intro && <p className="leading-relaxed whitespace-pre-line text-muted-foreground">{s.intro}</p>}
            </div>
          </div>

          {(s.education.length > 0 || s.experience.length > 0) && (
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {s.education.length > 0 && <ListCard title="Pendidikan" items={s.education} />}
              {s.experience.length > 0 && <ListCard title="Pengalaman profesional" items={s.experience} />}
            </div>
          )}

          {s.approach && (
            <section className="mt-8 border-y border-border py-6">
              <h3 className="mb-3 font-semibold">Pendekatan konseling</h3>
              <p className="leading-relaxed whitespace-pre-line text-muted-foreground">{s.approach}</p>
            </section>
          )}

          <section id="area-pendampingan" className="mt-14 scroll-mt-24">
            <h2 className="font-serif text-[1.75rem] leading-tight font-semibold sm:text-3xl">
              Area Permasalahan yang Dapat Didampingi
            </h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">{FOCUS_AREAS_INTRO}</p>
            <Accordion type="multiple" className="mt-6 border-t border-border/70">
              {FOCUS_AREAS.map((a, i) => (
                <AccordionItem key={a.id} value={a.id}>
                  <AccordionTrigger className="gap-4 text-left">
                    <span className="flex items-baseline gap-4">
                      <span className="w-7 shrink-0 font-serif text-sm text-peach-600 italic">{String(i + 1).padStart(2, "0")}</span>
                      <span className="text-[15px] font-medium">{a.title}</span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <ul className="list-disc space-y-1.5 pl-11 text-muted-foreground marker:text-peach-400">
                      {a.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            <div className="mt-8 grid gap-8 md:grid-cols-2">
              <div className="border-t-2 border-peach-200 py-5">
                <h3 className="font-serif text-lg font-semibold">Catatan layanan pernikahan</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{MARRIAGE_SERVICE_NOTE}</p>
              </div>
              <div className="border-t-2 border-lilac-200 py-5">
                <h3 className="font-serif text-lg font-semibold">Informasi tambahan</h3>
                {FOCUS_AREAS_CLOSING.map((t) => (
                  <p key={t} className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {t}
                  </p>
                ))}
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-sm font-medium text-primary underline underline-offset-4"
                  >
                    Diskusikan lewat WhatsApp
                  </a>
                )}
              </div>
            </div>
          </section>

          <section className="mt-14">
            <h3 className="mb-4 text-center font-serif text-2xl font-semibold">Yang selalu dijaga dalam setiap sesi</h3>
            <ul className="grid border-t border-border sm:grid-cols-2">
              {VALUES.map((v, i) => (
                <li key={v.title} className="border-b border-border py-5 sm:px-5 sm:odd:border-r sm:odd:pl-0">
                  <p className="font-serif text-sm text-peach-600 italic">{String(i + 1).padStart(2, "0")}</p>
                  <p className="mt-2 font-medium">{v.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{v.desc}</p>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-12 text-center">
            <p className="mb-4 font-serif text-lg text-muted-foreground italic">Saat kamu siap, ruang ini menantimu.</p>
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/booking">Mulai Konsultasi</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ListCard({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="border-t border-border py-5">
      <h3 className="mb-3 font-semibold">{title}</h3>
      <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
