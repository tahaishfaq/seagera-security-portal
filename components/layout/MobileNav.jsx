"use client";

import { MenuHamburger1Outlined } from "@lineiconshq/free-icons";
import { AppLineicon } from "@/components/icons/AppLineicon";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SeageraLogo } from "@/components/brand/SeageraLogo";
import { shellNavLinkClass } from "@/components/layout/shell-nav-variants";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/constants/brand";
import { getActiveNavHref } from "@/lib/nav-active";
import { cn } from "@/lib/utils";

/**
 * DESIGN.md `top-nav` on small screens: canvas band, ink brand, nav-link rows.
 *
 * @param {{ nav: { href: string; label: string }[] }} props
 */
export function MobileNav({ nav }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() ?? "";
  const activeHref = getActiveNavHref(pathname, nav);

  return (
    <div className="shrink-0 border-b border-border/80 bg-muted md:hidden">
      <div className="flex min-h-16 items-center justify-between gap-3 px-4 py-2.5">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 rounded-xl py-1 pl-0.5 pr-2 transition-colors hover:bg-card/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:ring-offset-2 focus-visible:ring-offset-muted"
          onClick={() => setOpen(false)}
        >
          <SeageraLogo width={32} height={32} className="h-8 w-8 shrink-0 object-contain" />
          <span className="truncate text-[15px] font-medium leading-[1.4] text-foreground">{BRAND.name}</span>
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="shrink-0 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen((v) => !v)}
        >
          <AppLineicon icon={MenuHamburger1Outlined} size={20} />
        </Button>
      </div>
      <nav className={cn("flex flex-col gap-1 border-t border-border/80 px-2 pb-3 pt-1", !open && "hidden")} aria-hidden={!open}>
        {nav.map((item) => {
          const active = activeHref === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={shellNavLinkClass({ active })}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
