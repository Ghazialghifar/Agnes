import Image from "next/image";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/**
 * ImageKit already resizes and converts the photo (see `tr=` in the URL), so
 * Next's optimizer is skipped (`unoptimized`) and the browser loads it directly.
 */
export function PsychologistPhoto({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <div className={cn("relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted", className)}>
      <Image
        src={siteConfig.photoUrl}
        alt={`${siteConfig.psychologistName}, ${siteConfig.psychologistTitle}`}
        fill
        unoptimized
        priority={priority}
        sizes="(min-width: 768px) 40vw, 100vw"
        className="object-cover"
      />
    </div>
  );
}
