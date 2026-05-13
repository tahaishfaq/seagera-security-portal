import * as React from "react";
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";

const spinnerVariants = cva(
  "inline-block shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent",
  {
    variants: {
      size: {
        sm: "size-3.5 border-[1.5px]",
        md: "size-4",
        lg: "size-5 border-[2.5px]",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

/**
 * Inline loading indicator — use inside buttons, rows, etc. Inherits `currentColor` for the ring.
 * When paired with visible loading text, pass `aria-hidden` so screen readers aren’t doubled.
 *
 * @param {{ size?: "sm" | "md" | "lg"; className?: string } & React.ComponentProps<"span">} props
 */
function Spinner({ className, size, ...props }) {
  return (
    <span
      data-slot="spinner"
      className={cn(spinnerVariants({ size }), className)}
      {...props}
    />
  );
}

export { Spinner, spinnerVariants };
