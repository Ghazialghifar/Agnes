import type { Metadata } from "next";
import Link from "next/link";

import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PsychologistPhoto } from "@/components/home/psychologist-photo";

export const metadata: Metadata = {
  title: "Profil Psikolog",
  description: `Kenal lebih dekat dengan ${siteConfig.psychologistName}, ${siteConfig.psychologistTitle}.`,
  alternates: { canonical: "/tentang" },
};

const VALUES = [
  { emoji: "🤍", title: "Mendengar dengan empati", desc: "Mendengarkan untuk memahami, bukan untuk menilai." },
  { emoji: "🌸", title: "Tanpa penghakiman", desc: "Apa pun ceritamu, kamu diterima sepenuhnya, apa adanya." },
  { emoji: "🔒", title: "Menjaga kerahasiaan", desc: "Setiap cerita diperlakukan dengan hati-hati dan dijaga kerahasiaannya." },
  { emoji: "🌿", title: "Mengikuti ritmemu", desc: "Arah sesi mengikuti tujuan dan kesiapanmu, tanpa terburu-buru." },
];

export default function TentangPage() {
  const s = siteConfig;

  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-4xl">
          <span className="sticker bg-peach-100 text-peach-800">Profil psikolog</span>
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

              <blockquote className="rounded-3xl bg-gradient-to-br from-peach-50 to-lilac-50 p-5">
                <p className="font-serif text-lg leading-snug text-peach-800 italic sm:text-xl">“{s.philosophy}”</p>
                <p className="mt-2 text-sm text-muted-foreground italic">{s.philosophyOriginal}</p>
              </blockquote>

              {s.intro && <p className="leading-relaxed whitespace-pre-line text-muted-foreground">{s.intro}</p>}

              <div>
                <h3 className="mb-3 font-semibold">Hal-hal yang dapat didampingi</h3>
                <ul className="flex flex-wrap gap-2">
                  {s.focusAreas.map((area) => (
                    <li key={area}>
                      <span className="rounded-full bg-lilac-100 px-3 py-1.5 text-sm font-medium text-lilac-800">{area}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {(s.education.length > 0 || s.experience.length > 0) && (
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {s.education.length > 0 && <ListCard title="Pendidikan" items={s.education} />}
              {s.experience.length > 0 && <ListCard title="Pengalaman profesional" items={s.experience} />}
            </div>
          )}

          {s.approach && (
            <Card className="mt-6">
              <CardContent className="p-6">
                <h3 className="mb-3 font-semibold">Pendekatan konseling</h3>
                <p className="leading-relaxed whitespace-pre-line text-muted-foreground">{s.approach}</p>
              </CardContent>
            </Card>
          )}

          <section className="mt-12">
            <h3 className="mb-4 text-center font-serif text-2xl font-semibold">Yang selalu dijaga dalam setiap sesi</h3>
            <ul className="grid gap-4 sm:grid-cols-2">
              {VALUES.map((v) => (
                <li key={v.title} className="rounded-3xl border bg-card p-5 shadow-soft">
                  <p className="font-medium">
                    <span aria-hidden className="mr-2">
                      {v.emoji}
                    </span>
                    {v.title}
                  </p>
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
    <Card>
      <CardContent className="p-6">
        <h3 className="mb-3 font-semibold">{title}</h3>
        <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
