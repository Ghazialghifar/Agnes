import type { Metadata } from "next";

import { RuangJeda } from "./ruang-jeda";

export const metadata: Metadata = {
  title: "Ruang Jeda",
  description: "Check-in perasaan 1 menit: kenali emosimu, tarik napas, dan beri dirimu jeda. Tidak ada data yang disimpan.",
  alternates: { canonical: "/ruang-jeda" },
};

export default function RuangJedaPage() {
  return (
    <div className="relative overflow-hidden py-10 md:py-14">
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-80 animate-float-slow rounded-full bg-lilac-100 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-24 size-80 animate-float rounded-full bg-mint-100 blur-3xl" />
      <div className="container-page relative">
        <div className="mx-auto max-w-2xl">
          <span className="sticker -rotate-2 bg-mint-100 text-mint-800">1 menit buat diri sendiri</span>
          <h1 className="mt-3 font-serif text-4xl font-bold md:text-5xl">Ruang Jeda</h1>
          <p className="mt-3 text-muted-foreground">
            Sebelum lanjut scroll, coba berhenti sebentar. Kenali apa yang kamu rasakan, lalu beri dirimu jeda kecil yang
            dipilih sesuai perasaanmu.
          </p>
          <div className="mt-8">
            <RuangJeda />
          </div>
        </div>
      </div>
    </div>
  );
}
