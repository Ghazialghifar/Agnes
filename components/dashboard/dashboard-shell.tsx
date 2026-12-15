"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, LayoutDashboard, LogOut, Menu } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

// Only pages that exist are listed. Add items here as modules are built.
const NAV_ITEMS = [
  { href: "/dashboard", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/dashboard/permintaan", label: "Permintaan Konsultasi", icon: ClipboardList },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const active = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
              )}
            >
              <item.icon className="size-5" aria-hidden />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function LogoutButton() {
  return (
    <form action="/api/auth/logout" method="post">
      <Button type="submit" variant="ghost" className="w-full justify-start gap-3">
        <LogOut className="size-5" aria-hidden />
        Keluar
      </Button>
    </form>
  );
}

export function DashboardShell({
  brandName,
  staffName,
  children,
}: {
  brandName: string;
  staffName: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
        <div className="sticky top-0 flex h-screen flex-col">
          <div className="flex h-16 items-center border-b border-sidebar-border px-6">
            <Link href="/" className="font-serif text-lg font-semibold">
              {brandName}
            </Link>
          </div>
          <nav aria-label="Dashboard" className="flex-1 overflow-y-auto px-3 py-4">
            <NavLinks />
          </nav>
          <div className="border-t border-sidebar-border p-4">
            <p className="mb-2 truncate px-3 text-xs text-muted-foreground">Masuk sebagai {staffName}</p>
            <LogoutButton />
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b border-border/60 px-4 lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Buka menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <SheetHeader className="border-b px-6 py-4">
                <SheetTitle className="font-serif text-lg">{brandName}</SheetTitle>
              </SheetHeader>
              <nav aria-label="Dashboard" className="px-3 py-4">
                <NavLinks onNavigate={() => setOpen(false)} />
              </nav>
              <div className="border-t p-4">
                <LogoutButton />
              </div>
            </SheetContent>
          </Sheet>
          <span className="font-serif font-semibold">{brandName}</span>
        </header>

        <main className="flex-1">
          <div className="container-page py-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
