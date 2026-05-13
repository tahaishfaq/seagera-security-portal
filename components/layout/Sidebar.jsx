"use client";

import { AngleDoubleLeftOutlined, AngleDoubleRightOutlined } from "@lineiconshq/free-icons";
import { AppLineicon } from "@/components/icons/AppLineicon";
import Link from "next/link";
import { SeageraLogo } from "@/components/brand/SeageraLogo";
import { NavIcon } from "@/components/layout/nav-icons";
import { shellNavLinkClass } from "@/components/layout/shell-nav-variants";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/constants/brand";
import { getActiveNavHref } from "@/lib/nav-active";
import { useUiStore } from "@/store/ui-store";
import { cn } from "@/lib/utils";

/**
 * Leadora-style rail: soft gray canvas, white active nav pill, collapse to icon-only.
 *
 * @param {{ nav: { href: string; label: string; icon: string }[]; pathname?: string }} props
 */
export function Sidebar({ nav, pathname = "" }) {
  const activeHref = getActiveNavHref(pathname, nav);
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);
  const collapsed = !sidebarOpen;

  return (
    <aside
      className={cn(
        "hidden h-full min-h-0 shrink-0 flex-col border-r border-border/80 bg-muted transition-[width] duration-200 ease-out md:flex",
        collapsed ? "w-18" : "w-64",
      )}
    >
      <div
        className={cn(
          "flex shrink-0 border-b border-border/80",
          collapsed
            ? "min-h-16 flex-col items-center justify-center gap-2 py-2"
            : "h-16 flex-row items-center justify-between gap-1 px-3",
        )}
      >
        <Link
          href="/"
          className={cn(
            "flex min-w-0 items-center rounded-xl py-1.5 transition-colors hover:bg-card/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:ring-offset-2 focus-visible:ring-offset-muted",
            collapsed ? "justify-center px-1" : "gap-2.5 pl-1 pr-2",
          )}
          title={BRAND.name}
        >
          <SeageraLogo width={36} height={36} className="h-9 w-9 shrink-0 object-contain" />
          {!collapsed ? (
            <span className="truncate text-[15px] font-semibold leading-[1.4] tracking-tight text-foreground">
              {BRAND.name}
            </span>
          ) : null}
        </Link>
        {collapsed ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 rounded-lg text-muted-foreground hover:bg-card/60 hover:text-foreground"
            aria-label="Expand sidebar"
            onClick={() => setSidebarOpen(true)}
          >
            <AppLineicon icon={AngleDoubleRightOutlined} size={16} />
          </Button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0 rounded-lg text-muted-foreground hover:bg-card/60 hover:text-foreground"
            aria-label="Collapse sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <AppLineicon icon={AngleDoubleLeftOutlined} size={18} />
          </Button>
        )}
      </div>
      <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-y-contain p-2">
        {nav.map((item) => {
          const active = activeHref === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={cn(
                shellNavLinkClass({ active }),
                "flex items-center gap-2.5",
                collapsed && "justify-center px-2",
              )}
            >
              <NavIcon name={item.icon} className="h-5 w-5 shrink-0 opacity-90" />
              {!collapsed ? <span className="truncate">{item.label}</span> : null}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
