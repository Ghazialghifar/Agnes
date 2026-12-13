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
      <CardContent className="flex items-center gap-3 p-4 sm:p-5">
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${tone}`}>{icon}</span>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <div className="font-medium break-words [overflow-wrap:anywhere]">{children}</div>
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
          <h1 className="text-center font-serif text-[2rem] font-semibold sm:text-4xl md:text-5xl">Hubungi kami</h1>
          <p className="mt-4 text-center text-muted-foreground">Ada yang ingin ditanyakan? Sapa kami kapan saja, kami senang mendengarnya.</p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {wa && (
              <ContactCard icon={<MessageCircle className="size-5" />} tone="bg-mint-100 text-mint-800" label="WhatsApp bantuan">
                <a href={wa} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {formatWhatsappDisplay()}
                </a>
              </ContactCard>
            )}
            <ContactCard icon={<InstagramIcon className="size-5" />} tone="bg-peach-100 text-peach-800" label="Instagram">
              <a href={s.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                @{s.instagramHandle}
              </a>
            </ContactCard>
            {s.email && (
              <ContactCard icon={<Mail className="size-5" />} tone="bg-lilac-100 text-lilac-800" label="Email">
                <a href={`mailto:${s.email}`} className="hover:underline">
                  {s.email}
                </a>
              </ContactCard>
            )}
            {s.practiceAddress && (
              <ContactCard icon={<MapPin className="size-5" />} tone="bg-butter-100 text-butter-800" label="Lokasi praktik">
                {s.practiceAddress}
                {s.mapsUrl && (
                  <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-1 block text-sm text-primary underline">
                    Buka di Google Maps
                  </a>
                )}
              </ContactCard>
            )}
          </div>

          <div className="mt-8 rounded-3xl bg-gradient-to-br from-peach-50 to-lilac-50 p-5 text-center sm:p-6">
            <p className="text-sm text-muted-foreground">
              Untuk konsultasi, silakan isi formulir di website terlebih dahulu agar data dan ceritamu tersimpan dengan aman.
              Ceritamu cukup dituliskan di formulir yang hanya dibaca psikolog, tidak perlu dikirim secara detail lewat
              WhatsApp.
            </p>
            <Button asChild className="mt-4 w-full sm:w-auto">
              <Link href="/booking">Mulai Konsultasi</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
