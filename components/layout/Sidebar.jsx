"use client";

import { AngleDoubleLeftOutlined, AngleDoubleRightOutlined } from "@lineiconshq/free-icons";
import { AppLineicon } from "@/components/icons/AppLineicon";
import { AnimatePresence, motion } from "framer-motion";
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
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 256 }}
      transition={{ type: "spring", stiffness: 360, damping: 32, mass: 0.75 }}
      className="relative hidden h-full min-h-0 shrink-0 flex-col border-r border-border/80 bg-muted md:flex"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="absolute right-0 top-10 z-20 h-8 w-8 translate-x-1/2 -translate-y-1/2 rounded-full border border-border/80 bg-card text-muted-foreground shadow-sm hover:bg-muted hover:text-foreground"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        onClick={() => setSidebarOpen(collapsed)}
      >
        <AppLineicon icon={collapsed ? AngleDoubleRightOutlined : AngleDoubleLeftOutlined} size={15} />
      </Button>
      <div
        className={cn(
          "flex h-20 shrink-0 border-b border-border/80",
          collapsed
            ? "items-center justify-center py-2"
            : "items-center justify-center px-3 py-2",
        )}
      >
        <Link
          href="/"
          className={cn(
            "flex min-w-0 flex-col items-center justify-center rounded-xl px-2 py-1 transition-colors hover:bg-card/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:ring-offset-2 focus-visible:ring-offset-muted",
          )}
          title={BRAND.name}
        >
          <SeageraLogo width={100} height={100} className="size-40 shrink-0 object-contain" />
        </Link>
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
              <AnimatePresence initial={false}>
                {!collapsed ? (
                  <motion.span
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                    transition={{ duration: 0.14, ease: "easeOut" }}
                    className="truncate"
                  >
                    {item.label}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>
    </motion.aside>
  );
}
