import { PublicHeader } from "./public-header";
import { PublicFooter } from "./public-footer";
import { WhatsappHelp } from "./whatsapp-help";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip">
      {/* A single quiet wash connects the header and hero. No decorative blobs. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[42rem] bg-peach-50/55" />

      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-card focus:px-4 focus:py-2 focus:shadow"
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
