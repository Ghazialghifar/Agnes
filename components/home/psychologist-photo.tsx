import Image from "next/image";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/**
 * with a lot of room around her, so the crop uses only `object-position` and
 * does not artificially enlarge or darken the source image.
 */
export function PsychologistPhoto({ className, priority }: { className?: string; priority?: boolean }) {
  const src = siteConfig.photoUrl;
  const remote = /^https?:\/\//.test(src);

  return (
    <div
      className={cn(
        "relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-[#2b2326] ring-1 ring-peach-200 shadow-soft",
        className,
      )}
    >
      <Image
        src={src}
        alt={`${siteConfig.psychologistName}, ${siteConfig.psychologistTitle}`}
        fill
        unoptimized={remote}
        priority={priority}
        sizes="(min-width: 768px) 40vw, 92vw"
        quality={90}
        className="object-cover"
        style={{ objectPosition: siteConfig.photoPosition }}
      />
    </div>
  );
}
