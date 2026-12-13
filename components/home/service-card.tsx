import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { cn, formatRupiah } from "@/lib/utils";
import { DELIVERY_LABEL, DELIVERY_TONE, type CatalogService } from "@/lib/services/catalog";
import { Button } from "@/components/ui/button";

const CARD_TONE: Record<string, string> = {
  video: "bg-lilac-50",
  chat: "bg-butter-50",
  offline: "bg-mint-50",
  flexible: "bg-peach-50",
};

export function ServiceCard({ service, detailed = false }: { service: CatalogService; detailed?: boolean }) {
  const isSeminar = service.requestFlow === "seminar";
  const href = isSeminar ? "/seminar" : `/booking?service=${service.slug}`;

  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-3xl border border-border/70 p-5 shadow-soft transition-transform hover:-translate-y-1 sm:p-6",
        CARD_TONE[service.delivery],
      )}
    >
      <span className={cn("w-fit rounded-full px-3 py-1 text-xs font-semibold", DELIVERY_TONE[service.delivery])}>
        {isSeminar ? "Sekolah & komunitas" : DELIVERY_LABEL[service.delivery]}
      </span>
      <h3 className="mt-4 font-serif text-xl font-semibold">{service.name}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {detailed ? service.description : service.shortDescription}
      </p>

      {detailed && service.highlights.length > 0 && (
        <ul className="mt-4 space-y-2">
          {service.highlights.map((h) => (
            <li key={h} className="flex gap-2 text-sm">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              {h}
            </li>
          ))}
        </ul>
      )}

      {detailed && service.addons.length > 0 && (
        <div className="mt-4 space-y-2">
          {service.addons.map((a) => (
            <div key={a.code} className="rounded-2xl border border-dashed border-peach-200 bg-card/70 p-4 text-sm">
              <p className="font-semibold">
                + {a.name}: {formatRupiah(a.price)}
              </p>
              <p className="mt-1 text-muted-foreground">{a.description}</p>
              {a.eligibilityNote && <p className="mt-1 text-xs font-semibold text-peach-800">{a.eligibilityNote}</p>}
              <p className="mt-2 text-xs text-muted-foreground">
                Total dengan tes: <strong className="text-foreground">{formatRupiah(service.price + a.price)}</strong>
              </p>
            </div>
          ))}
        </div>
      )}

      {detailed && service.location && (
        <p className="mt-4 text-sm">
          <span className="text-muted-foreground">Lokasi: </span>
          {service.location}
        </p>
      )}

      <div className="mt-auto pt-6">
        <p>
          <span className="text-2xl font-bold">{formatRupiah(service.price)}</span>{" "}
          <span className="text-sm text-muted-foreground">{service.priceUnit}</span>
        </p>
        <Button asChild className="mt-4 w-full" variant={isSeminar ? "outline" : "default"}>
          <Link href={href}>
            {isSeminar ? "Ajukan seminar" : "Pilih layanan ini"}
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </article>
  );
}
