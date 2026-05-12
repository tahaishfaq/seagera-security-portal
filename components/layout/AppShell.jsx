"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { MobileNav } from "@/components/layout/MobileNav";

/**
 * @param {{
 *   title: string;
 *   nav: { href: string; label: string; icon: string }[];
 *   children: import("react").ReactNode;
 * }} props
 */
export function AppShell({ title, nav, children }) {
  const pathname = usePathname() ?? "";
  const mobileNav = nav.map(({ href, label }) => ({ href, label }));
  return (
    <div className="flex min-h-[calc(100vh-0px)] bg-background">
      <Sidebar nav={nav} pathname={pathname} />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileNav nav={mobileNav} />
        <Topbar title={title} />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
