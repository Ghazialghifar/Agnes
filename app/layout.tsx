import "@/app/globals.css";

import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Bricolage_Grotesque } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { siteConfig } from "@/config/site";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const fullName = `${siteConfig.psychologistName}, ${siteConfig.psychologistTitle}`;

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
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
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
  themeColor: "#fffcf7",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} ${bricolage.variable}`}>
      <body className="min-h-screen bg-background font-sans antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
