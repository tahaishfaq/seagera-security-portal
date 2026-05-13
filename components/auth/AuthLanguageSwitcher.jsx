"use client";

import { Suspense, useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { GlobalLanguageSwitcher } from "@/components/common/GlobalLanguageSwitcher";
import { normalizeLocale } from "@/lib/i18n";

/**
 * @param {{ locale: string; tone?: "light" | "dark" }} props
 */
function AuthLanguageSwitcherInner({ locale, tone = "light" }) {
  const pathname = usePathname() || "/login";
  const searchParams = useSearchParams();
  const loc = normalizeLocale(locale);

  const next = useMemo(() => {
    const q = searchParams.toString();
    return q ? `${pathname}?${q}` : pathname;
  }, [pathname, searchParams]);

  return (
    <GlobalLanguageSwitcher locale={loc} mode="cookie" nextPath={next} tone={tone} />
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
