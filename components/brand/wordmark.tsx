import { cn } from "@/lib/utils";

/**
 * Text logo: "PSIKOLOG" in small spaced capitals above "Agnes" in a script
 * face. Purely typographic, so it stays sharp at any size.
 */
export function Wordmark({ className, size = "md" }: { className?: string; size?: "md" | "lg" }) {
  return (
    <span className={cn("inline-flex flex-col items-start leading-none select-none", className)}>
      <span
        className={cn(
          "pl-0.5 font-sans font-semibold tracking-[0.42em] text-muted-foreground uppercase",
          size === "lg" ? "text-[11px]" : "text-[9px]",
        )}
      >
        Psikolog
      </span>
      <span className={cn("-mt-0.5 font-script text-primary", size === "lg" ? "text-[2.75rem]" : "text-[2.1rem]")}>
        Agnes
      </span>
    </span>
  );
}
