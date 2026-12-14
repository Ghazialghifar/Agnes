import type { Metadata } from "next";
import Link from "next/link";

import { siteConfig } from "@/config/site";
import { MARRIAGE_SERVICE_NOTE } from "@/lib/content/focus-areas";
import { getActiveServices } from "@/lib/supabase/public";
import { ServiceCard } from "@/components/home/service-card";

export const metadata: Metadata = {
  title: "Layanan & Harga",
  description:
    "Konseling online (video call & chat), tatap muka di Bekasi, konseling pasangan & pranikah, dan seminar untuk sekolah & komunitas.",
  alternates: { canonical: "/layanan" },
};

export const revalidate = 300;

export default async function LayananPage() {
  const services = await getActiveServices();

  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.28em] text-peach-800 uppercase">Harga transparan</p>
          <h1 className="mt-3 font-serif text-[2rem] font-semibold sm:text-4xl md:text-5xl">Layanan & harga</h1>
          <p className="mt-3 text-muted-foreground">
            Pilih cara bercerita yang paling nyaman untukmu. Setiap sesi dijaga kerahasiaannya, dan jadwal kita atur bersama
            lewat WhatsApp setelah kamu mengisi formulir.
          </p>
        </div>

        {!services ? (
          <p className="mt-10 border-y border-dashed py-8 text-center text-sm text-muted-foreground">
            Info layanan sedang tidak dapat dimuat. Silakan coba beberapa saat lagi.
          </p>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <ServiceCard key={s.id} service={s} detailed />
            ))}
          </div>
        )}

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <div className="border-t border-lilac-200 py-6 md:pr-7">
            <h2 className="font-serif text-lg font-semibold">Catatan layanan pernikahan</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{MARRIAGE_SERVICE_NOTE}</p>
          </div>
          <div className="border-t border-peach-200 py-6 md:px-7">
            <h2 className="font-serif text-lg font-semibold">Tentang lokasi tatap muka</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Saat ini {siteConfig.callName} belum memiliki ruang praktik tetap. Sesi tatap muka dilakukan di area{" "}
              {siteConfig.practiceAreas.join(" dan ")}, di tempat yang kita sepakati bersama agar kamu merasa nyaman dan
              privasimu tetap terjaga.
            </p>
          </div>
          <div className="border-t border-butter-400 py-6 md:pl-7">
            <h2 className="font-serif text-lg font-semibold">Ganti jadwal & pembatalan</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Bisa diajukan lewat WhatsApp paling lambat 24 jam sebelum sesi. Detailnya ada di{" "}
              <Link href="/kebijakan-pembatalan" className="text-primary underline underline-offset-2">
                Kebijakan Pembatalan
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
