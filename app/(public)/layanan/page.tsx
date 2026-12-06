import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Video, MapPin } from "lucide-react";

const SERVICES = [
  {
    slug: "konseling-online",
    name: "Konseling Individual Online",
    type: "online" as const,
    shortDescription: "Sesi konseling individual melalui video meeting dari tempat yang nyaman bagimu.",
    description: "Sesi konseling individual yang dilakukan secara online untuk membantu kamu mengeksplorasi pikiran, perasaan, dan situasi yang sedang dihadapi dari tempat yang nyaman bagimu.",
    duration: 60,
    price: 150000,
    terms: "Pastikan koneksi internet stabil dan kamu berada di ruang yang privat selama sesi. Tautan meeting dikirim melalui email setelah pembayaran terkonfirmasi.",
  },
  {
    slug: "konseling-offline",
    name: "Konseling Individual Offline",
    type: "offline" as const,
    shortDescription: "Sesi konseling individual secara tatap muka di ruang praktik.",
    description: "Sesi konseling individual secara tatap muka dalam ruang yang privat dan nyaman.",
    duration: 60,
    price: 150000,
    location: "Senin - Jumat, 09.00 - 11.00 & 13.00 - 16.00",
    terms: "Harap datang 5–10 menit sebelum sesi dimulai. Keterlambatan tidak menambah durasi sesi.",
  },
];

export default function LayananPage() {
  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-center font-serif text-3xl md:text-4xl">Layanan</h1>
          <p className="mt-4 text-center text-muted-foreground">
            Konseling individual secara online atau tatap muka, sesuai kebutuhanmu.
          </p>

          <div className="mt-10 space-y-6">
            {SERVICES.map((service) => (
              <Card key={service.slug}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <Badge variant={service.type === "online" ? "online" : "offline"}>
                        {service.type === "online" ? "Online" : "Offline"}
                      </Badge>
                      <h2 className="mt-2 text-xl font-semibold">{service.name}</h2>
                    </div>
                    {service.type === "online" ? (
                      <Video className="size-6 text-dusty-600" />
                    ) : (
                      <MapPin className="size-6 text-sage-600" />
                    )}
                  </div>

                  <p className="mt-4 text-muted-foreground">{service.description}</p>

                  <ul className="mt-4 space-y-2 text-sm">
                    <li className="flex gap-3">
                      <span className="text-muted-foreground">Durasi:</span>
                      <span className="font-medium">{service.duration} menit</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-muted-foreground">Biaya:</span>
                      <span className="font-medium">
                        {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(service.price)}
                      </span>
                    </li>
                    {service.location && (
                      <li className="flex gap-3">
                        <span className="text-muted-foreground">Lokasi:</span>
                        <span className="font-medium">{service.location}</span>
                      </li>
                    )}
                  </ul>

                  <p className="mt-4 text-sm text-muted-foreground">{service.terms}</p>

                  <Button asChild className="mt-6">
                    <Link href={`/booking?service=${service.slug}`}>Booking Konsultasi</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
