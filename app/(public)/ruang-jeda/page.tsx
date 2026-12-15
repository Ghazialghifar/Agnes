import type { Metadata } from "next";

import { RuangJeda } from "./ruang-jeda";

export const metadata: Metadata = {
  title: "Ruang Jeda",
  description: "Check-in perasaan 1 menit: kenali emosimu, tarik napas, dan beri dirimu jeda. Tidak ada data yang disimpan.",
  alternates: { canonical: "/ruang-jeda" },
};

export default function RuangJedaPage() {
  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.28em] text-peach-800 uppercase">Satu menit untuk dirimu</p>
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
