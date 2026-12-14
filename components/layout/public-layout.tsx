import { PublicHeader } from "./public-header";
import { PublicFooter } from "./public-footer";
import { WhatsappHelp } from "./whatsapp-help";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip">
      {/* One soft background behind both the header and the first section, so they read as one surface. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[44rem]">
        <div className="absolute inset-0 bg-gradient-to-b from-peach-50 via-peach-50/50 to-transparent" />
        <div className="absolute -top-40 -left-32 size-[26rem] rounded-full bg-peach-100/70 blur-3xl" />
        <div className="absolute top-10 -right-40 size-[24rem] rounded-full bg-lilac-100/70 blur-3xl" />
      </div>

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
      <PublicFooter />
      <WhatsappHelp />
    </div>
  );
}
