import { redirect } from "next/navigation";
import { BookingFlow } from "./booking-flow";

export default function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  // In Next.js 16, searchParams is async
  return <BookingPageContent searchParams={searchParams} />;
}

async function BookingPageContent({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  
  // Validate service slug
  const validSlugs = ["konseling-online", "konseling-offline"];
  if (service && !validSlugs.includes(service)) {
    redirect("/layanan");
  }

  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-center font-serif text-2xl md:text-3xl">
            Booking Konsultasi
          </h1>
          <p className="mt-3 text-center text-muted-foreground">
            Pilih layanan, jadwal, dan lengkapi informasi untuk mengajukan sesi konsultasi.
          </p>
          <div className="mt-8">
            <BookingFlow initialServiceSlug={service} />
          </div>
        </div>
      </div>
    </div>
  );
}
