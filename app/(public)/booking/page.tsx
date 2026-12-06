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
    <div className="bg-gradient-to-b from-mint-50 to-background py-8 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-2xl">
          <span className="sticker -rotate-2 bg-butter-100 text-butter-800">± 5 menit</span>
          <h1 className="mt-3 font-serif text-3xl font-bold md:text-4xl">Mulai konsultasi</h1>
          <p className="mt-2 text-muted-foreground">
            Pilih layanan, kenalan sebentar, dan ceritakan secukupnya. Setelah itu jadwal dan pembayaran diatur bareng lewat
            WhatsApp.
          </p>
          <div className="mt-8">
            <BookingFlow initialServiceSlug={typeof service === "string" ? service : undefined} />
          </div>
        </div>
      </div>
    </div>
  );
}
