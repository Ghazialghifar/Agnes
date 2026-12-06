import type { Metadata } from "next";

import { BookingFlow } from "./booking-flow";

export const metadata: Metadata = {
  title: "Booking Konsultasi",
  description: "Pilih layanan dan jadwal konseling yang tersedia, lalu lengkapi data dan screening awal.",
  alternates: { canonical: "/booking" },
};

export default async function BookingPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;

  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-center font-serif text-3xl md:text-4xl">Booking Konsultasi</h1>
          <p className="mt-3 text-center text-muted-foreground">
            Pilih layanan dan jadwal, lalu lengkapi data diri dan screening awal.
          </p>
          <div className="mt-8">
            <BookingFlow initialServiceSlug={typeof service === "string" ? service : undefined} />
          </div>
        </div>
      </div>
    </div>
  );
}
