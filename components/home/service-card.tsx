import Link from "next/link";
import { Check } from "lucide-react";

import { cn, formatRupiah } from "@/lib/utils";
import { DELIVERY_LABEL, type CatalogService } from "@/lib/services/catalog";

const ACCENT: Record<string, string> = {
  video: "border-t-lilac-400",
  chat: "border-t-butter-400",
  offline: "border-t-mint-400",
  flexible: "border-t-peach-400",
};

/** Flat, editorial service summary. Colour is an accent, not a card background. */
export function ServiceCard({ service, detailed = false }: { service: CatalogService; detailed?: boolean }) {
  const isSeminar = service.requestFlow === "seminar";
  const href = isSeminar ? "/seminar" : `/booking?service=${service.slug}`;

  return (
    <article className={cn("flex h-full flex-col border-t-[3px] bg-card px-1 py-6 sm:px-2", ACCENT[service.delivery])}>
      <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        {isSeminar ? "Sekolah & komunitas" : DELIVERY_LABEL[service.delivery]}
      </p>
      <h3 className="mt-3 font-serif text-xl font-semibold">{service.name}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {detailed ? service.description : service.shortDescription}
      </p>

      {detailed && service.highlights.length > 0 && (
        <ul className="mt-5 space-y-2 border-t border-border/70 pt-4">
          {service.highlights.map((h) => (
            <li key={h} className="flex gap-2 text-sm">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              {h}
            </li>
          ))}
        </ul>
      )}

      {detailed && service.addons.length > 0 && (
        <div className="mt-5 border-l-2 border-peach-200 pl-4">
          {service.addons.map((a) => (
            <div key={a.code} className="text-sm">
              <p className="font-semibold">
                Tambahan {a.name}: {formatRupiah(a.price)}
              </p>
              <p className="mt-1 text-muted-foreground">{a.description}</p>
              {a.eligibilityNote && <p className="mt-1 text-xs font-medium text-peach-800">{a.eligibilityNote}</p>}
              <p className="mt-2 text-xs text-muted-foreground">
                Total dengan tes: <strong className="text-foreground">{formatRupiah(service.price + a.price)}</strong>
              </p>
            </div>
          ))}
        </div>
      )}

      {detailed && service.location && (
        <p className="mt-5 border-t border-border/70 pt-4 text-sm">
          <span className="text-muted-foreground">Lokasi: </span>
          {service.location}
        </p>
      )}

      <div className="mt-auto pt-7">
        <p className="font-serif text-2xl font-semibold">
          {formatRupiah(service.price)} <span className="font-sans text-sm font-normal text-muted-foreground">{service.priceUnit}</span>
        </p>
        <Link
          href={href}
          className="mt-5 inline-flex border-b border-primary pb-1 text-sm font-semibold text-primary transition-colors hover:border-primary-hover hover:text-primary-hover"
        >
          {isSeminar ? "Ajukan seminar" : "Pilih layanan ini"}
        </Link>
      </div>
    </article>
  );
}
