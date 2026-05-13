"use client";

import { ShellTopbarActions } from "@/components/layout/ShellTopbarActions";

/**
 * Leadora-style header: greeting + date on the left (white column), utilities on the right.
 *
 * @param {{
 *   greetingPrimary: string;
 *   greetingSecondary: string;
 *   userRoleLabel: string;
 *   children?: import("react").ReactNode;
 * }} props
 */
export function Topbar({ greetingPrimary, greetingSecondary, userRoleLabel, children }) {
  return (
    <header className="flex min-h-18 shrink-0 items-center justify-between gap-4 border-b border-border/80 bg-card px-4 py-3 sm:px-6 sm:py-4">
      <div className="min-w-0 flex-1">
        <p className="truncate text-lg font-semibold leading-tight tracking-tight text-foreground sm:text-xl">
          {greetingPrimary}
        </p>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">{greetingSecondary}</p>
      </div>
      <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
        {children}
        <ShellTopbarActions userRoleLabel={userRoleLabel} />
      </div>
    </header>
  );
}
