import Image from "next/image";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/**
 * Portrait of the psychologist. The source photo is a full-length shot with a
 * lot of room around her, so it is cropped with `object-position` and a light
 * zoom anchored on the same point to keep her face and outfit in frame.
 *
 * Local files (from /public) go through Next's image optimizer; remote URLs
 * are loaded as-is.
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
        className="object-cover"
        style={{
          objectPosition: siteConfig.photoPosition,
          transform: "scale(1.25)",
          transformOrigin: siteConfig.photoPosition,
        }}
      />
      {/* Soft blush wash at the bottom so the dark photo sits well on the pastel page. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-peach-200/40 to-transparent" />
    </div>
  );
}
