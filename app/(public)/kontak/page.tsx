import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, MessageCircle } from "lucide-react";

import { siteConfig, whatsappLink, formatWhatsappDisplay } from "@/config/site";
import { HELP_WHATSAPP_MESSAGE } from "@/lib/booking/whatsapp";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InstagramIcon } from "@/components/icons/instagram";

export const metadata: Metadata = {
  title: "Hubungi Kami",
  description: `Hubungi ${siteConfig.psychologistName} untuk pertanyaan seputar layanan konseling.`,
  alternates: { canonical: "/kontak" },
};

function ContactCard({
  icon,
  tone,
  label,
  children,
}: {
  icon: React.ReactNode;
  tone: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-5">
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${tone}`}>{icon}</span>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <div className="font-medium break-words">{children}</div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function KontakPage() {
  const wa = whatsappLink(HELP_WHATSAPP_MESSAGE);
  const s = siteConfig;

  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-center font-serif text-4xl font-bold md:text-5xl">Hubungi kami</h1>
          <p className="mt-4 text-center text-muted-foreground">Ada pertanyaan atau kendala? Jangan ragu untuk menghubungi.</p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {wa && (
              <ContactCard icon={<MessageCircle className="size-5" />} tone="bg-sage-100 text-sage-600" label="WhatsApp bantuan">
                <a href={wa} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {formatWhatsappDisplay()}
                </a>
              </ContactCard>
            )}
            <ContactCard icon={<InstagramIcon className="size-5" />} tone="bg-earth-100 text-earth-500" label="Instagram">
              <a href={s.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                @{s.instagramHandle}
              </a>
            </ContactCard>
            {s.email && (
              <ContactCard icon={<Mail className="size-5" />} tone="bg-dusty-100 text-dusty-600" label="Email">
                <a href={`mailto:${s.email}`} className="hover:underline">
                  {s.email}
                </a>
              </ContactCard>
            )}
            {s.practiceAddress && (
              <ContactCard icon={<MapPin className="size-5" />} tone="bg-sage-100 text-sage-600" label="Lokasi praktik">
                {s.practiceAddress}
                {s.mapsUrl && (
                  <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-1 block text-sm text-primary underline">
                    Buka di Google Maps
                  </a>
                )}
              </ContactCard>
            )}
          </div>

          <div className="mt-8 rounded-3xl bg-butter-50 p-6 text-center">
            <p className="text-sm text-muted-foreground">
              Untuk konsultasi, isi formulir di website dulu ya, supaya data dan ceritamu tersimpan aman. Mohon tidak mengirim
              cerita permasalahan secara detail lewat WhatsApp; ceritamu cukup diisi di formulir yang hanya dibaca psikolog.
            </p>
            <Button asChild className="mt-4">
              <Link href="/booking">Mulai Konsultasi</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
