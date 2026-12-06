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
      className="fixed right-4 bottom-4 z-40 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-md transition-colors hover:bg-sage-800 focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none sm:right-6 sm:bottom-6"
    >
      <MessageCircle className="size-5" aria-hidden />
      Butuh Bantuan?
    </a>
  );
}
