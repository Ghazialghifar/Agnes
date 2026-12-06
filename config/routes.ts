export const PUBLIC_ROUTES = [
  "/",
  "/tentang",
  "/layanan",
  "/layanan/[slug]",
  "/faq",
  "/kontak",
  "/kebijakan-privasi",
  "/syarat-dan-ketentuan",
  "/kebijakan-pembatalan",
  "/disclaimer-darurat",
] as const;

export const AUTH_ROUTES = ["/login", "/auth/callback", "/auth/confirm"] as const;

export const DASHBOARD_ROUTES = [
  "/dashboard",
  "/dashboard/booking",
  "/dashboard/kalender",
  "/dashboard/klien",
  "/dashboard/screening",
  "/dashboard/layanan",
  "/dashboard/jadwal",
  "/dashboard/laporan",
  "/dashboard/pengaturan",
] as const;

export function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"));
}

export function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some((r) => pathname === r);
}

export function isDashboardRoute(pathname: string): boolean {
  return pathname === "/dashboard" || pathname.startsWith("/dashboard/");
}
