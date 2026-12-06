import type { Metadata } from "next";

import { requireStaff } from "@/lib/auth/staff";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();

  return (
    <DashboardShell brandName={siteConfig.brandName} staffName={staff.fullName}>
      {children}
    </DashboardShell>
  );
}
