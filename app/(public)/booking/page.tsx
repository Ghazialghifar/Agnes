import type { Metadata } from "next";

import { BookingFlow } from "./booking-flow";

export const metadata: Metadata = {
  title: "Mulai Konsultasi",
  description: "Pilih layanan, isi data diri dan cerita singkat, lalu atur jadwal dan pembayaran lewat WhatsApp.",
  alternates: { canonical: "/booking" },
};

export default async function BookingPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;

  return (
    <div className="py-8 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.28em] text-peach-800 uppercase">Sekitar 5 menit</p>
          <h1 className="mt-3 font-serif text-[2rem] font-semibold sm:text-4xl">Mulai konsultasi</h1>
          <p className="mt-2 text-muted-foreground">
            Pilih layanan, berkenalan sebentar, lalu ceritakan secukupnya, sebatas yang kamu nyaman. Setelah itu, jadwal dan
            pembayaran kita atur bersama lewat WhatsApp.
          </p>
          <div className="mt-8">
            <BookingFlow initialServiceSlug={typeof service === "string" ? service : undefined} />
          </div>
        </div>
      </div>
    </div>
  );
}
