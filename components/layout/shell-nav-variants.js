import { cn } from "@/lib/utils";

/**
 * Leadora-style sidebar rows on a soft `muted` rail: active item reads as a white pill on gray.
 * Inactive: muted ink; hover: slight lift toward card white.
 *
 * @param {{ active?: boolean; className?: string }} props
 */
export function shellNavLinkClass({ active = false, className } = {}) {
  return cn(
    "rounded-xl px-3 py-2.5 text-[15px] font-medium leading-[1.4] tracking-normal transition-[color,box-shadow,background-color]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:ring-offset-2 focus-visible:ring-offset-muted",
    active
      ? "bg-card text-foreground shadow-sm ring-1 ring-black/[0.04]"
      : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
    className,
  );
}
