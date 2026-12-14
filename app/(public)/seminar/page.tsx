import type { Metadata } from "next";

import { getActiveServices } from "@/lib/supabase/public";
import { formatRupiah } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { SeminarForm } from "./seminar-form";

export const metadata: Metadata = {
  title: "Undang Seminar",
  description: "Seminar kesehatan mental, parenting, pendidikan, dan pengembangan diri untuk sekolah dan komunitas.",
  alternates: { canonical: "/seminar" },
};

export const revalidate = 300;

export default async function SeminarPage() {
  const seminar = (await getActiveServices())?.find((s) => s.requestFlow === "seminar");

  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <p className="text-[11px] font-semibold tracking-[0.28em] text-peach-800 uppercase">Sekolah & komunitas</p>
          <h1 className="mt-3 font-serif text-[2rem] font-semibold sm:text-4xl">Undang seminar</h1>
          <p className="mt-3 text-muted-foreground">
            {seminar?.description ??
              "Seminar edukasi seputar kesehatan mental, parenting, pendidikan, dan pengembangan diri untuk sekolah dan komunitas."}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {(seminar?.highlights ?? []).map((t) => (
              <span key={t} className="rounded-full bg-lilac-100 px-3 py-1.5 text-sm font-medium text-lilac-800">
                {t}
              </span>
            ))}
          </div>

          {seminar && (
            <p className="mt-6 text-lg">
              <span className="font-bold">{formatRupiah(seminar.price)}</span>{" "}
              <span className="text-muted-foreground">{seminar.priceUnit}</span>
            </p>
          )}

          <Card className="mt-8 rounded-3xl">
            <CardContent className="p-4 sm:p-6">
              <h2 className="mb-5 font-serif text-xl font-semibold">Ceritakan tentang acaramu</h2>
              <SeminarForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
