"use client";

import { Suspense, useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { getTranslator, normalizeLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * @param {{ locale: string; tone?: "light" | "dark" }} props
 */
function AuthLanguageSwitcherInner({ locale, tone = "light" }) {
  const pathname = usePathname() || "/login";
  const searchParams = useSearchParams();
  const loc = normalizeLocale(locale);
  const t = getTranslator(loc);

  const next = useMemo(() => {
    const q = searchParams.toString();
    return q ? `${pathname}?${q}` : pathname;
  }, [pathname, searchParams]);

  const enHref = `/api/set-locale?locale=en&next=${encodeURIComponent(next)}`;
  const svHref = `/api/set-locale?locale=sv&next=${encodeURIComponent(next)}`;

  const shell =
    tone === "dark"
      ? "border-white/15 bg-white/5 backdrop-blur-sm"
      : "border-border bg-muted/40 backdrop-blur-sm";
  const active =
    tone === "dark" ? "bg-white/15 text-white" : "bg-card text-foreground shadow-sm";
  const idle =
    tone === "dark"
      ? "text-white/70 hover:bg-white/10 hover:text-white"
      : "text-muted-foreground hover:bg-muted hover:text-foreground";

  return (
    <div
      className={cn("flex items-center gap-1 rounded-full border p-1", shell)}
      role="navigation"
      aria-label={t("auth.languageSwitch")}
    >
      {loc === "en" ? (
        <span className={cn("rounded-full px-3 py-1.5 text-xs font-medium", active)}>{t("auth.languageEnglish")}</span>
      ) : (
        <a href={enHref} className={cn("rounded-full px-3 py-1.5 text-xs font-medium transition-colors", idle)}>
          {t("auth.languageEnglish")}
        </a>
      )}
      {loc === "sv" ? (
        <span className={cn("rounded-full px-3 py-1.5 text-xs font-medium", active)}>{t("auth.languageSwedish")}</span>
      ) : (
        <a href={svHref} className={cn("rounded-full px-3 py-1.5 text-xs font-medium transition-colors", idle)}>
          {t("auth.languageSwedish")}
        </a>
      )}
    </div>
  );
}

/**
 * Full-page &lt;a&gt; navigation avoids client soft-nav to the same route without picking up the new cookie.
 * `useSearchParams` must be under Suspense when used from the root auth layout.
 *
 * @param {{ locale: string; tone?: "light" | "dark" }} props
 */
export function AuthLanguageSwitcher(props) {
  return (
    <Suspense fallback={<div className="h-9 w-[7.25rem] shrink-0 rounded-full border border-border bg-muted/30" />}>
      <AuthLanguageSwitcherInner {...props} />
    </Suspense>
  );
}
