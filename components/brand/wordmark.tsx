import { cn } from "@/lib/utils";

/**
 * Wordmark: "Agnes" in an italic serif with a thin rule and "PSIKOLOG" set in
 * spaced capitals beneath it. Typography only, so it stays sharp at any size.
 */
export function Wordmark({ className, size = "md" }: { className?: string; size?: "md" | "lg" }) {
  const big = size === "lg";
  return (
    <span className={cn("inline-flex flex-col items-start select-none", className)}>
      <span
        className={cn(
          "font-serif font-medium italic leading-none text-primary",
          big ? "text-[2.4rem]" : "text-[1.9rem]",
        )}
      >
        Agnes
      </span>
      <span className="mt-1.5 flex w-full items-center gap-2">
        <span aria-hidden className="h-px w-4 bg-peach-400" />
        <span
          className={cn(
            "font-sans font-semibold tracking-[0.32em] text-peach-800 uppercase",
            big ? "text-[10px]" : "text-[8.5px]",
          )}
        >
          Psikolog
        </span>
      </span>
    </span>
  );
}
