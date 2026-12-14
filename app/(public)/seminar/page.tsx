import type { Metadata } from "next";

import { getActiveServices } from "@/lib/supabase/public";
import { formatRupiah } from "@/lib/utils";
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

          <ul className="mt-6 grid border-t border-border sm:grid-cols-2">
            {(seminar?.highlights ?? []).map((t) => (
              <li key={t} className="border-b border-border py-3 text-sm text-lilac-800 sm:odd:pr-4 sm:even:pl-4">
                {t}
              </li>
            ))}
          </ul>

          {seminar && (
            <p className="mt-6 text-lg">
              <span className="font-bold">{formatRupiah(seminar.price)}</span>{" "}
              <span className="text-muted-foreground">{seminar.priceUnit}</span>
            </p>
          )}

          <section className="mt-10 border-t-2 border-peach-200 pt-7">
            <h2 className="mb-6 font-serif text-xl font-semibold">Ceritakan tentang acaramu</h2>
            <SeminarForm />
          </section>
        </div>
      </div>
    </div>
  );
}
