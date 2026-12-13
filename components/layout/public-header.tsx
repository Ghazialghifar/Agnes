"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flower2, Menu } from "lucide-react";

import { cn } from "@/lib/utils";
import { NAV_ITEMS, siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function PublicHeader() {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/50 bg-background/85 backdrop-blur-md">
      <nav aria-label="Utama" className="container-page flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex min-w-0 items-center gap-2">
          <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-peach-100 text-peach-800">
            <Flower2 className="size-4" />
          </span>
          <span className="truncate font-serif text-lg font-semibold tracking-tight whitespace-nowrap">{siteConfig.brandName}</span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className={cn(
                  "rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                  isActive(pathname, item.href)
                    ? "bg-peach-100 text-peach-800"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-2">
          {/* On phones the bottom bar already has a "Konsultasi" button. */}
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/booking">Mulai Konsultasi</Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Buka menu" className="lg:hidden">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-[320px]">
              <SheetHeader>
                <SheetTitle className="font-serif text-lg">{siteConfig.brandName}</SheetTitle>
              </SheetHeader>
              <ul className="mt-4 flex flex-col gap-1 px-2">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={isActive(pathname, item.href) ? "page" : undefined}
                      className={cn(
                        "block rounded-2xl px-4 py-3 text-[15px] font-medium transition-colors",
                        isActive(pathname, item.href)
                          ? "bg-peach-100 text-peach-800"
                          : "text-foreground/80 hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li className="mt-3 px-2">
                  <Button asChild className="w-full">
                    <Link href="/booking" onClick={() => setOpen(false)}>
                      Mulai Konsultasi
                    </Link>
                  </Button>
                </li>
                <li>
                  <Link
                    href="/seminar"
                    onClick={() => setOpen(false)}
                    className="block rounded-2xl px-4 py-3 text-[15px] font-medium text-foreground/80 hover:bg-muted"
                  >
                    Undang Seminar
                  </Link>
                </li>
              </ul>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
