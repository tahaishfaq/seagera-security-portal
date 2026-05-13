import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Brand mark is often LCP in shell/auth layouts. We always use `loading="eager"` so Next.js does not warn when
 * this image is above the fold without `priority` (small nav instances). Use `priority` on the largest hero logo only.
 *
 * @param {{
 *   className?: string;
 *   width?: number;
 *   height?: number;
 *   priority?: boolean;
 * }} props
 */
export function SeageraLogo({
  className,
  width = 100,
  height = 100,
  priority = false,
}) {
  return (
    <Image
      src="/icons/logo.png"
      alt="Seagera Security"
      width={width}
      height={height}
      priority={priority}
      loading="eager"
      className={cn("h-auto w-auto object-contain", className)}
    />
  );
}
