import { PublicHeader } from "./public-header";
import { PublicFooter } from "./public-footer";
import { WhatsappHelp } from "./whatsapp-help";
import { MobileNav } from "./mobile-nav";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-card focus:px-4 focus:py-2 focus:shadow"
      >
        Lewati ke konten
      </a>
      <PublicHeader />
      <main id="konten" className="flex-1">
        {children}
      </main>
      <div className="pb-20 md:pb-0">
        <PublicFooter />
      </div>
      <WhatsappHelp />
      <MobileNav />
    </div>
  );
}
