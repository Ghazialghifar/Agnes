import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseOrigin = (() => {
  try {
    return supabaseUrl ? new URL(supabaseUrl).origin : "";
  } catch {
    return "";
  }
})();

/**
 * Content Security Policy.
 * - Payment is currently arranged over WhatsApp (plain links); Midtrans Snap
 *   redirect mode, when enabled, also loads no third-party script.
 * - The psychologist photo is served from ImageKit (ik.imagekit.io).
 * - Google Maps is embedded through an iframe on the contact page.
 * - 'unsafe-inline' for scripts is required by Next.js inline bootstrap scripts
 *   unless every page uses nonce-based dynamic rendering.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabaseOrigin} https://ik.imagekit.io https://lh3.googleusercontent.com`.trim(),
  "font-src 'self' data:",
  `connect-src 'self' ${supabaseOrigin}${isDev ? " ws: http://localhost:*" : ""}`.trim(),
  "frame-src https://www.google.com https://maps.google.com",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const privatePaths = [
  "/booking/manage/:path*",
  "/booking/reschedule/:path*",
  "/booking/cancellation/:path*",
  "/dashboard",
  "/dashboard/:path*",
  "/login",
  "/auth/:path*",
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "ik.imagekit.io", pathname: "/bvy564cc0/**" },
      ...(supabaseOrigin
        ? [{ protocol: "https" as const, hostname: new URL(supabaseOrigin).hostname, pathname: "/storage/v1/object/public/**" }]
        : []),
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Token-bearing and private pages must never be cached or indexed.
      ...privatePaths.map((source) => ({
        source,
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      })),
    ];
  },
};

export default nextConfig;
