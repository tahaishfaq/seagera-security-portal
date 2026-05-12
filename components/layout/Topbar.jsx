"use client";

/**
 * @param {{ title: string; children?: import("react").ReactNode }} props
 */
export function Topbar({ title, children }) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4">
      <h1 className="text-lg font-semibold tracking-tight text-foreground">{title}</h1>
      <div className="flex items-center gap-2">{children}</div>
    </header>
  );
}
