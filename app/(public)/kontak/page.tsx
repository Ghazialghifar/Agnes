import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, MessageCircle } from "lucide-react";

import { siteConfig, whatsappLink, formatWhatsappDisplay } from "@/config/site";
import { HELP_WHATSAPP_MESSAGE } from "@/lib/booking/whatsapp";
import { Button } from "@/components/ui/button";
import { InstagramIcon } from "@/components/icons/instagram";

export const metadata: Metadata = {
  title: "Hubungi Kami",
  description: `Hubungi ${siteConfig.psychologistName} untuk pertanyaan seputar layanan konseling.`,
  alternates: { canonical: "/kontak" },
};

function ContactRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[24px_1fr] gap-4 border-b border-border py-5 first:border-t">
      <span className="mt-1 text-primary">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs tracking-[0.08em] text-muted-foreground uppercase">{label}</p>
        <div className="mt-1 font-medium break-words [overflow-wrap:anywhere]">{children}</div>
      </div>
    </div>
  );
}

export default function KontakPage() {
  const wa = whatsappLink(HELP_WHATSAPP_MESSAGE);
  const s = siteConfig;

  return (
    <div className="py-12 md:py-20">
      <div className="container-page grid gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-20">
        <div>
          <p className="text-xs font-semibold tracking-[0.12em] text-peach-800 uppercase">Kontak</p>
          <h1 className="mt-3 font-serif text-[2rem] font-semibold sm:text-4xl md:text-5xl">Mari berbicara.</h1>
          <p className="mt-4 max-w-md text-muted-foreground">
            Untuk pertanyaan mengenai layanan, jadwal, atau proses pendaftaran, hubungi kami melalui salah satu kanal berikut.
          </p>
        </div>

        <div>
          {wa && (
            <ContactRow icon={<MessageCircle className="size-5" />} label="WhatsApp">
              <a href={wa} target="_blank" rel="noopener noreferrer" className="hover:underline">
                {formatWhatsappDisplay()}
              </a>
            </ContactRow>
          )}
          <ContactRow icon={<InstagramIcon className="size-5" />} label="Instagram">
            <a href={s.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
              @{s.instagramHandle}
            </a>
          </ContactRow>
          {s.email && (
            <ContactRow icon={<Mail className="size-5" />} label="Email">
              <a href={`mailto:${s.email}`} className="hover:underline">
                {s.email}
              </a>
            </ContactRow>
          )}
          {s.practiceAddress && (
            <ContactRow icon={<MapPin className="size-5" />} label="Lokasi praktik">
              {s.practiceAddress}
              {s.mapsUrl && (
                <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-1 block text-sm text-primary underline">
                  Buka di Google Maps
                </a>
              )}
            </ContactRow>
          )}
        </div>

        <div className="border-l-2 border-peach-200 pl-5 md:col-start-2">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Untuk konsultasi, isi formulir di website terlebih dahulu agar data dan ceritamu tersimpan dengan aman. Ceritamu
            cukup dituliskan di formulir yang hanya dibaca psikolog, tidak perlu dikirim secara detail lewat WhatsApp.
          </p>
          <Button asChild className="mt-5 w-full sm:w-auto">
            <Link href="/booking">Mulai Konsultasi</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
