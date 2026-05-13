"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState, useTransition } from "react";
import { normalizeLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * @param {{
 *   locale: string;
 *   mode: "cookie" | "session";
 *   nextPath?: string;
 *   tone?: "light" | "dark";
 *   className?: string;
 * }} props
 */
export function GlobalLanguageSwitcher({
  locale,
  mode,
  nextPath = "/",
  tone = "light",
  className,
}) {
  const router = useRouter();
  const { update } = useSession();
  const [isPending, startTransition] = useTransition();
  const [savingLocale, setSavingLocale] = useState("");
  const loc = normalizeLocale(locale);

  const shell =
    tone === "dark"
      ? "border-white/15 bg-white/5 backdrop-blur-sm"
      : "border-border bg-muted/50 backdrop-blur-sm";
  const active =
    tone === "dark" ? "bg-white/15 text-white" : "bg-card text-foreground shadow-sm";
  const idle =
    tone === "dark"
      ? "text-white/70 hover:bg-white/10 hover:text-white"
      : "text-muted-foreground hover:bg-muted hover:text-foreground";

  const enHref = `/api/set-locale?locale=en&next=${encodeURIComponent(nextPath)}`;
  const svHref = `/api/set-locale?locale=sv&next=${encodeURIComponent(nextPath)}`;

  async function changeLocale(nextLocale) {
    if (mode !== "session") return;
    if (nextLocale === loc || savingLocale || isPending) return;
    setSavingLocale(nextLocale);
    try {
      const res = await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: nextLocale }),
      });
      if (!res.ok) return;
      await update({ locale: nextLocale });
      startTransition(() => router.refresh());
    } finally {
      setSavingLocale("");
    }
  }

  return (
    <div
      className={cn("flex items-center gap-1 rounded-full border p-1", shell, className)}
      role="navigation"
      aria-label="Language switch"
    >
      {mode === "cookie" ? (
        loc === "en" ? (
          <span className={cn("h-8 rounded-full px-3 text-xs font-medium leading-8", active)}>English</span>
        ) : (
          <a href={enHref} className={cn("h-8 rounded-full px-3 text-xs font-medium leading-8 transition-colors", idle)}>
            English
          </a>
        )
      ) : (
        <button
          type="button"
          onClick={() => changeLocale("en")}
          disabled={!!savingLocale || isPending}
          className={cn(
            "h-8 rounded-full px-3 text-xs font-medium transition-colors",
            loc === "en" ? active : idle
          )}
        >
          English
        </button>
      )}

      {mode === "cookie" ? (
        loc === "sv" ? (
          <span className={cn("h-8 rounded-full px-3 text-xs font-medium leading-8", active)}>Swedish</span>
        ) : (
          <a href={svHref} className={cn("h-8 rounded-full px-3 text-xs font-medium leading-8 transition-colors", idle)}>
            Swedish
          </a>
        )
      ) : (
        <button
          type="button"
          onClick={() => changeLocale("sv")}
          disabled={!!savingLocale || isPending}
          className={cn(
            "h-8 rounded-full px-3 text-xs font-medium transition-colors",
            loc === "sv" ? active : idle
          )}
        >
          Swedish
        </button>
      )}
    </div>
  );
}
