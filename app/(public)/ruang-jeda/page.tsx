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
      <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-24 size-80 animate-float rounded-full bg-peach-100 blur-3xl" />
      <div className="container-page relative">
        <div className="mx-auto max-w-2xl">
          <span className="sticker bg-mint-100 text-mint-800">Satu menit untuk dirimu</span>
          <h1 className="mt-3 font-serif text-[2rem] font-semibold sm:text-4xl md:text-5xl">Ruang Jeda</h1>
          <p className="mt-3 text-muted-foreground">
            Sebelum kembali ke riuhnya hari, berhentilah sejenak. Kenali apa yang sedang kamu rasakan, lalu berikan dirimu
            jeda kecil yang lembut, dipilih sesuai perasaanmu.
          </p>
          <div className="mt-8">
            <RuangJeda />
          </div>
        </div>
      </div>
    </div>
  );
}
