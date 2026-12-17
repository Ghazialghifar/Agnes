import "@/app/globals.css";

import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { siteConfig } from "@/config/site";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

// Elegant serif for headings; italic is used for soft accents in titles.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const fullName = `${siteConfig.psychologistName}, ${siteConfig.psychologistTitle}`;

/**
 * Vercel environment variables are plain strings. Accept both the preferred
 * absolute URL and a hostname pasted without the protocol.
 */
function getMetadataBase(): URL {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";
  const absolute = /^[a-z][a-z\d+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`;

  try {
    return new URL(absolute);
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.psychologistName}, Psikolog | Konseling Online & Offline`,
    template: `%s | ${siteConfig.brandName}`,
  },
  description:
    "Konseling individual secara online maupun tatap muka, dengan ruang yang aman, hangat, dan tanpa penghakiman. Lihat jadwal tersedia dan booking langsung.",
  keywords: ["psikolog", "konseling", "konseling online", "konseling offline", "kesehatan mental", siteConfig.psychologistName],
  authors: [{ name: fullName }],
  creator: fullName,
  metadataBase: getMetadataBase(),
  alternates: { canonical: "/" },
  openGraph: {
    title: `${siteConfig.psychologistName}, Psikolog | Konseling Online & Offline`,
    description: siteConfig.tagline,
    url: "/",
    siteName: siteConfig.brandName,
    locale: "id_ID",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: fullName, description: siteConfig.tagline },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#fffaf7",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-background font-sans antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
