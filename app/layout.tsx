import "@/app/globals.css";

import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Lora } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Gusniar Octora Azhari, M.Psi., Psikolog | Konseling Online & Offline",
    template: "%s — Gusniar Octora Azhari",
  },
  description:
    "Ruang aman untuk konseling individual secara online maupun tatap muka. Booking jadwal, pilih layanan, dan lakukan pembayaran secara mandiri.",
  keywords: [
    "psikolog",
    "konseling",
    "konseling online",
    "konseling offline",
    "terapi",
    "kesehatan mental",
    "psikolog Indonesia",
    "Gusniar Octora Azhari",
    "psikolog Agnes",
  ],
  authors: [{ name: "Gusniar Octora Azhari" }],
  creator: "Gusniar Octora Azhari",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  alternates: { canonical: "/" },
  openGraph: {
    title: "Gusniar Octora Azhari, M.Psi., Psikolog | Konseling Online & Offline",
    description: "Ruang aman untuk konseling individual secara online maupun tatap muka.",
    url: "/",
    siteName: "Agnes Psychology",
    locale: "id_ID",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Gusniar Octora Azhari, M.Psi., Psikolog", description: "Ruang aman untuk konseling individual." },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#fbf8f3",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} ${lora.variable}`}>
      <body className="min-h-screen bg-background font-sans antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
