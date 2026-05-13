"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { MobileNav } from "@/components/layout/MobileNav";
import { Toaster } from "@/components/ui/sonner";
import { getActiveNavHref } from "@/lib/nav-active";

/**
 * @param {{
 *   greetingPrimary: string;
 *   greetingSecondary: string;
 *   userRoleLabel: string;
 *   nav: { href: string; label: string; icon: string }[];
 *   children: import("react").ReactNode;
 * }} props
 */
export function AppShell({ greetingPrimary, greetingSecondary, userRoleLabel, nav, children }) {
  const pathname = usePathname() ?? "";
  const activeHref = getActiveNavHref(pathname, nav);
  const activeItem = nav.find((item) => item.href === activeHref) ?? null;
  const pageTitle = activeItem?.label ?? greetingPrimary;
  const mobileNav = nav.map(({ href, label }) => ({ href, label }));
  return (
    <div className="flex h-dvh max-h-dvh min-h-0 w-full overflow-hidden bg-muted">
      <Sidebar nav={nav} pathname={pathname} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-card">
        <MobileNav nav={mobileNav} />
        <Topbar
          greetingPrimary={pageTitle}
          greetingSecondary={greetingSecondary}
          userRoleLabel={userRoleLabel}
        />
        <main className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain bg-card">{children}</main>
      </div>
      <Toaster />
    </div>
  );
}
