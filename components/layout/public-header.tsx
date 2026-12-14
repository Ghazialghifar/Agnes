"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { NAV_ITEMS, SECONDARY_NAV, siteConfig, whatsappLink } from "@/config/site";
import { HELP_WHATSAPP_MESSAGE } from "@/lib/booking/whatsapp";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Wordmark } from "@/components/brand/wordmark";

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/**
 * Transparent at the top so it blends into the page background, then gains a
 * soft frosted background once the page is scrolled.
 */
export function PublicHeader() {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const wa = whatsappLink(HELP_WHATSAPP_MESSAGE);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-[background-color,box-shadow,backdrop-filter] duration-300",
        scrolled ? "bg-background/80 shadow-[0_1px_0_0_var(--border)] backdrop-blur-md" : "bg-transparent",
      )}
    >
      <nav aria-label="Utama" className="container-page flex h-[4.5rem] items-center justify-between gap-4">
        <Link href="/" aria-label={`${siteConfig.brandName}, ke beranda`} className="shrink-0">
          <Wordmark />
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <ul className="flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative py-2 text-[15px] transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-primary after:transition-transform",
                      active
                        ? "text-foreground after:scale-x-100"
                        : "text-muted-foreground after:scale-x-0 hover:text-foreground hover:after:scale-x-100",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Button asChild size="sm" className="px-5">
            <Link href="/booking">Mulai Konsultasi</Link>
          </Button>
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2.5 rounded-full px-1 py-2 text-sm font-medium text-foreground md:hidden"
            >
              Menu
              <span aria-hidden className="flex w-5 flex-col items-end gap-[5px]">
                <span className="h-px w-5 bg-foreground" />
                <span className="h-px w-3.5 bg-foreground" />
              </span>
            </button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="flex w-full flex-col border-0 bg-gradient-to-b from-peach-50 via-background to-lilac-50 sm:max-w-sm"
          >
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <div className="px-6 pt-5">
              <Link href="/" onClick={() => setOpen(false)} aria-label="Ke beranda">
                <Wordmark />
              </Link>
            </div>

            <ul className="mt-10 space-y-1 px-6">
              {[{ href: "/", label: "Beranda" }, ...NAV_ITEMS].map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "block py-2 font-serif text-[1.9rem] leading-tight transition-colors",
                        active ? "text-primary italic" : "text-foreground hover:text-primary",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <ul className="mt-6 space-y-1 border-t border-border/70 px-6 pt-6">
              {SECONDARY_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block py-1.5 text-[15px] text-muted-foreground hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-auto space-y-3 px-6 pt-8 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <Button asChild size="lg" className="w-full">
                <Link href="/booking" onClick={() => setOpen(false)}>
                  Mulai Konsultasi
                </Link>
              </Button>
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center text-sm text-muted-foreground underline-offset-4 hover:underline"
                >
                  Ada pertanyaan? Sapa kami di WhatsApp
                </a>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
