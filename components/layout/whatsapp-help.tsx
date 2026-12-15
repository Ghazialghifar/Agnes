import { MessageCircle } from "lucide-react";

import { whatsappLink } from "@/config/site";
import { HELP_WHATSAPP_MESSAGE } from "@/lib/booking/whatsapp";

/** Floating help button. Hidden until a WhatsApp number is configured. */
export function WhatsappHelp() {
  const href = whatsappLink(HELP_WHATSAPP_MESSAGE);
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Butuh bantuan? Chat WhatsApp"
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 inline-flex items-center gap-2 rounded-full border border-white/80 bg-card/90 p-3 text-sm font-medium text-foreground shadow-soft backdrop-blur transition-transform hover:-translate-y-0.5 focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none md:right-6 md:bottom-6 md:px-4"
    >
      <MessageCircle className="size-5 text-primary" aria-hidden />
      <span className="hidden md:inline">Butuh Bantuan?</span>
    </a>
  );
}
