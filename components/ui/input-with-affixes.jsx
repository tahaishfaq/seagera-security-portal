import * as React from "react";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

/**
 * Text input with optional leading icon and trailing slot (e.g. password visibility).
 * Leading padding follows DESIGN.md text-input rhythm; icons use muted foreground.
 *
 * @param {{
 *   startIcon?: import("react").ComponentType<{ className?: string }>;
 *   endAffix?: import("react").ReactNode;
 * } & import("react").InputHTMLAttributes<HTMLInputElement>} props
 */
const InputWithAffixes = React.forwardRef(function InputWithAffixes(
  { startIcon: StartIcon, endAffix, className, ...inputProps },
  ref,
) {
  return (
    <div className={cn("relative w-full", className)}>
      {StartIcon ? (
        <span
          className="pointer-events-none absolute left-3.5 top-1/2 z-1 -translate-y-1/2 text-muted-foreground [&>svg]:size-5"
          aria-hidden
        >
          <StartIcon />
        </span>
      ) : null}
      <Input
        ref={ref}
        {...inputProps}
        className={cn(StartIcon && "pl-11", endAffix && "pr-12", inputProps.className)}
      />
      {endAffix ? (
        <div className="absolute right-1.5 top-1/2 z-1 flex -translate-y-1/2 items-center">{endAffix}</div>
      ) : null}
    </div>
  );
});

export { InputWithAffixes };
