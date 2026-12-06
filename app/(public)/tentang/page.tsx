import type { Metadata } from "next";
import Link from "next/link";

import { siteConfig } from "@/config/site";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PsychologistPhoto } from "@/components/home/psychologist-photo";

export const metadata: Metadata = {
  title: "Tentang",
  description: `Kenal lebih dekat dengan ${siteConfig.psychologistName}, ${siteConfig.psychologistTitle}.`,
  alternates: { canonical: "/tentang" },
};

const VALUES = [
  { title: "Empatik", desc: "Mendengarkan untuk memahami, bukan untuk menilai." },
  { title: "Tanpa penghakiman", desc: "Apa pun ceritamu, kamu diterima apa adanya." },
  { title: "Menjaga privasi", desc: "Informasimu diperlakukan dengan hati-hati dan rahasia." },
  { title: "Berpusat pada kebutuhanmu", desc: "Arah sesi mengikuti tujuan dan ritmemu." },
];

export default function TentangPage() {
  const s = siteConfig;

  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-4xl">
          <h1 className="sr-only">Tentang {s.psychologistName}</h1>

          <div className="grid items-start gap-10 md:grid-cols-[300px_1fr]">
            <PsychologistPhoto priority />

            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-3xl">{s.psychologistName}</h2>
                <p className="mt-1 text-muted-foreground">{s.psychologistTitle}</p>
                {s.licenseNumber && <p className="mt-1 text-sm text-muted-foreground">Izin praktik: {s.licenseNumber}</p>}
              </div>

              <blockquote className="font-serif text-xl leading-relaxed text-sage-800 italic">“{s.philosophy}”</blockquote>

              {s.intro && <p className="leading-relaxed whitespace-pre-line text-muted-foreground">{s.intro}</p>}

              <div>
                <h3 className="mb-3 font-semibold">Bidang yang dapat didampingi</h3>
                <ul className="flex flex-wrap gap-2">
                  {s.focusAreas.map((area) => (
                    <li key={area}>
                      <Badge variant="outline">{area}</Badge>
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
            <h3 className="mb-4 text-center font-serif text-2xl">Nilai yang saya pegang</h3>
            <ul className="grid gap-4 sm:grid-cols-2">
              {VALUES.map((v) => (
                <li key={v.title} className="rounded-2xl border bg-card p-5">
                  <p className="font-medium">{v.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{v.desc}</p>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-12 text-center">
            <Button asChild size="lg">
              <Link href="/booking">Booking Konsultasi</Link>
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
