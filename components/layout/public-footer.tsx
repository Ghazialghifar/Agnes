import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";

import { siteConfig, whatsappLink, formatWhatsappDisplay } from "@/config/site";
import { HELP_WHATSAPP_MESSAGE } from "@/lib/booking/whatsapp";
import { InstagramIcon } from "@/components/icons/instagram";
import { Wordmark } from "@/components/brand/wordmark";

const FOOTER_NAV = [
  { href: "/tentang", label: "Profil Psikolog" },
  { href: "/layanan", label: "Layanan & Harga" },
  { href: "/booking", label: "Mulai Konsultasi" },
  { href: "/seminar", label: "Undang Seminar" },
  { href: "/ruang-jeda", label: "Ruang Jeda" },
  { href: "/faq", label: "Tanya Jawab" },
  { href: "/kontak", label: "Hubungi Kami" },
];

const LEGAL_NAV = [
  { href: "/kebijakan-privasi", label: "Kebijakan Privasi" },
  { href: "/syarat-dan-ketentuan", label: "Syarat & Ketentuan" },
  { href: "/kebijakan-pembatalan", label: "Kebijakan Pembatalan" },
  { href: "/disclaimer-darurat", label: "Disclaimer Darurat" },
];

export function PublicFooter() {
  const wa = whatsappLink(HELP_WHATSAPP_MESSAGE);

  return (
    <footer className="bg-gradient-to-b from-background to-peach-50">
      <div className="container-page py-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" aria-label={`${siteConfig.brandName}, ke beranda`}>
              <Wordmark size="lg" />
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {siteConfig.psychologistName}, {siteConfig.psychologistTitle}. Ruang yang hangat dan aman untuk bercerita,
              secara online maupun tatap muka, tanpa penghakiman.
            </p>
          </div>

          <nav aria-label="Navigasi footer">
            <h3 className="text-sm font-semibold">Navigasi</h3>
            <ul className="mt-3 space-y-2">
              {FOOTER_NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Informasi legal">
            <h3 className="text-sm font-semibold">Informasi</h3>
            <ul className="mt-3 space-y-2">
              {LEGAL_NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-2 lg:col-span-1">
            <h3 className="text-sm font-semibold">Kontak</h3>
            <ul className="mt-3 space-y-3">
              <li>
                <a
                  href={siteConfig.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                >
                  <InstagramIcon className="size-4" />@{siteConfig.instagramHandle}
                </a>
              </li>
              {wa && (
                <li>
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                  >
                    <MessageCircle className="size-4" aria-hidden />
                    {formatWhatsappDisplay()}
                  </a>
                </li>
              )}
              {siteConfig.email && (
                <li>
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="flex min-w-0 items-center gap-2 text-sm break-all text-muted-foreground hover:text-foreground"
                  >
                    <Mail className="size-4" aria-hidden />
                    {siteConfig.email}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 space-y-2 border-t border-border/40 pt-6 text-center">
          <p className="text-xs text-muted-foreground">
            Layanan ini bukan layanan darurat. Dalam keadaan darurat, hubungi 112 atau IGD rumah sakit terdekat.
          </p>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {siteConfig.brandName}. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </div>
    </footer>
  );
}
