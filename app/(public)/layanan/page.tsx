import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Video } from "lucide-react";

import { siteConfig } from "@/config/site";
import { getActiveServices } from "@/lib/supabase/public";
import { formatRupiah } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Layanan & Tarif",
  description: "Konseling individual online dan offline: durasi, tarif, dan ketentuan layanan.",
  alternates: { canonical: "/layanan" },
};

export const revalidate = 300;

export default async function LayananPage() {
  const services = await getActiveServices();

  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-center font-serif text-3xl md:text-4xl">Layanan</h1>
          <p className="mt-4 text-center text-muted-foreground">
            Konseling individual secara online atau tatap muka, sesuai kebutuhanmu.
          </p>

          {!services ? (
            <p className="mt-10 rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              Informasi layanan sedang tidak dapat dimuat. Silakan coba beberapa saat lagi.
            </p>
          ) : services.length === 0 ? (
            <p className="mt-10 text-center text-sm text-muted-foreground">Belum ada layanan yang aktif saat ini.</p>
          ) : (
            <div className="mt-10 space-y-6">
              {services.map((svc) => {
                const location = svc.type === "offline" ? svc.location || siteConfig.practiceAddress : "";
                return (
                  <Card key={svc.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Badge variant={svc.type}>{svc.type === "online" ? "Online" : "Offline"}</Badge>
                          <h2 className="mt-2 text-xl font-semibold">{svc.name}</h2>
                        </div>
                        {svc.type === "online" ? (
                          <Video className="size-6 text-dusty-600" aria-hidden />
                        ) : (
                          <MapPin className="size-6 text-sage-600" aria-hidden />
                        )}
                      </div>

                      <p className="mt-4 leading-relaxed text-muted-foreground">{svc.description}</p>

                      <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
                        <div>
                          <dt className="text-muted-foreground">Durasi</dt>
                          <dd className="font-medium">{svc.duration_minutes} menit</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Biaya</dt>
                          <dd className="font-medium">{formatRupiah(svc.price)} / sesi</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">{svc.type === "online" ? "Media" : "Lokasi"}</dt>
                          <dd className="font-medium">
                            {svc.type === "online"
                              ? svc.meeting_platform || "Video meeting"
                              : location || "Alamat dikirim setelah booking terkonfirmasi"}
                          </dd>
                        </div>
                      </dl>

                      {svc.terms && <p className="mt-4 text-sm text-muted-foreground">{svc.terms}</p>}

                      <div className="mt-6 flex flex-wrap gap-3">
                        <Button asChild>
                          <Link href={`/booking?service=${svc.slug}`}>
                            {svc.type === "online" ? "Pilih Konseling Online" : "Pilih Konseling Offline"}
                          </Link>
                        </Button>
                        <Button asChild variant="outline">
                          <Link href={`/booking?service=${svc.slug}`}>Lihat jadwal tersedia</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Ketentuan perubahan jadwal dan pembatalan ada di{" "}
            <Link href="/kebijakan-pembatalan" className="underline underline-offset-2">
              Kebijakan Pembatalan
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
