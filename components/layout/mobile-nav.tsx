"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HandHeart, Home, Leaf, MessageCircleHeart, UserRound } from "lucide-react";

import { cn } from "@/lib/utils";
import { isActive } from "./public-header";

const ITEMS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/layanan", label: "Layanan", icon: HandHeart },
  { href: "/booking", label: "Konsultasi", icon: MessageCircleHeart, primary: true },
  { href: "/ruang-jeda", label: "Ruang Jeda", icon: Leaf },
  { href: "/tentang", label: "Profil", icon: UserRound },
];

/** App-like bottom bar for phones. Hidden from md up, where the header nav is enough. */
export function MobileNav() {
  const pathname = usePathname();
  if (pathname.startsWith("/booking")) return null; // keep the form distraction-free

  return (
    <nav
      aria-label="Navigasi cepat"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="flex min-h-16 flex-col items-center justify-center gap-1 px-0.5 text-center text-[10.5px] leading-tight font-medium"
              >
                <span
                  className={cn(
                    "flex items-center justify-center rounded-full transition-colors",
                    item.primary ? "size-11 -mt-5 bg-primary text-primary-foreground shadow-pop ring-4 ring-background" : "size-8",
                    !item.primary && active && "bg-peach-100 text-peach-800",
                    !item.primary && !active && "text-muted-foreground",
                  )}
                >
                  <item.icon className="size-5" aria-hidden />
                </span>
                <span className={active ? "text-foreground" : "text-muted-foreground"}>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
