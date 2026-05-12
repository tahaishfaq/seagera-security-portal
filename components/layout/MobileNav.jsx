"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * @param {{ nav: { href: string; label: string }[] }} props
 */
export function MobileNav({ nav }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border bg-card px-4 py-2 md:hidden">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">Menu</span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen((v) => !v)}
        >
          <Menu className="h-5 w-5" />
        </Button>
      </div>
      <nav className={cn("mt-2 flex flex-col gap-1", !open && "hidden")}>
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-md px-2 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            onClick={() => setOpen(false)}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
