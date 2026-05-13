"use client";

import { ShellTopbarActions } from "@/components/layout/ShellTopbarActions";

/**
 * Leadora-style header: greeting + date on the left (white column), utilities on the right.
 *
 * @param {{
 *   greetingPrimary: string;
 *   userRoleLabel: string;
 *   children?: import("react").ReactNode;
 * }} props
 */
export function Topbar({ greetingPrimary, userRoleLabel, children }) {
  return (
    <header className="flex h-20 shrink-0 items-center justify-between gap-4 border-b border-border/80 bg-card px-4 sm:px-6">
      <div className="min-w-0 flex-1">
        <p className="truncate text-lg font-semibold leading-tight tracking-tight text-foreground sm:text-xl">
          {greetingPrimary}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
        {children}
        <ShellTopbarActions userRoleLabel={userRoleLabel} />
      </div>
    </header>
  );
}
