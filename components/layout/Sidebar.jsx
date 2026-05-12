"use client";

import Link from "next/link";
import * as LucideIcons from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * @param {{ nav: { href: string; label: string; icon: string }[]; pathname?: string }} props
 */
export function Sidebar({ nav, pathname = "" }) {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-card md:flex md:flex-col">
      <div className="flex h-14 items-center border-b border-border px-4">
        <Link href="/" className="text-sm font-semibold tracking-tight text-foreground">
          Seagera Security
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-0.5 p-3">
        {nav.map((item) => {
          const Icon = LucideIcons[item.icon];
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                active && "bg-muted text-foreground",
              )}
            >
              {Icon ? (
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
              ) : null}
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
