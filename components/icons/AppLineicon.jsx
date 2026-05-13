"use client";

import { Lineicons } from "@lineiconshq/react-lineicons";
import { cn } from "@/lib/utils";

/**
 * SVG icon from Lineicons (React + free-icons). See https://lineicons.com/docs/installation
 *
 * @param {{
 *   icon: import("@lineiconshq/free-icons").IconData;
 *   size?: number;
 *   className?: string;
 *   strokeWidth?: number;
 * } & Omit<import("react").SVGProps<SVGSVGElement>, "ref" | "children">} props
 */
export function AppLineicon({ icon, size = 20, className, strokeWidth = 1.5, ...rest }) {
  return (
    <Lineicons
      icon={icon}
      size={size}
      color="currentColor"
      strokeWidth={strokeWidth}
      className={cn("shrink-0", className)}
      {...rest}
    />
  );
}
