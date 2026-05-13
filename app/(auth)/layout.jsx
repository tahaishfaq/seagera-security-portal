import { cookies } from "next/headers";
import { AuthLanguageSwitcher } from "@/components/auth/AuthLanguageSwitcher";
import { AuthLocaleProvider } from "@/components/auth/auth-locale-context";
import { SeageraLogo } from "@/components/brand/SeageraLogo";
import { BRAND } from "@/constants/brand";
import { AUTH_PREFERRED_LOCALE_COOKIE, normalizeLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

/**
 * @param {{ isSv: boolean; variant: "panel" | "mobile" }} props
 */
function AuthMarketingHeadline({ isSv, variant }) {
  const isPanel = variant === "panel";
  return (
    <div className={cn("flex w-full max-w-md flex-col items-center text-center", isPanel ? "gap-6" : "gap-3")}>
      <div className={cn("flex flex-col items-center", isPanel ? "gap-3" : "gap-2")}>
        <h1
          className={cn(
            "font-display font-normal tracking-tight",
            isPanel ? "text-3xl text-white sm:text-4xl md:text-5xl" : "text-2xl text-foreground sm:text-3xl",
          )}
        >
          {BRAND.name}
        </h1>
        <p
          className={cn(
            "text-[15px] font-medium leading-snug",
            isPanel ? "text-white/90" : "text-foreground/90",
          )}
        >
          {isSv ? BRAND.taglineSv : BRAND.taglineEn}
        </p>
      </div>
      <p
        className={cn(
          "max-w-md text-xs leading-relaxed sm:text-sm",
          isPanel ? "text-white/65" : "text-muted-foreground",
        )}
      >
        {isSv ? BRAND.legalLine : BRAND.legalLineEn}
      </p>
    </div>
  );
}

export default async function AuthLayout({ children }) {
  const cookieStore = await cookies();
  const preferredLocale = normalizeLocale(
    cookieStore.get(AUTH_PREFERRED_LOCALE_COOKIE)?.value,
  );
  const isSv = preferredLocale === "sv";

  return (
    <AuthLocaleProvider locale={preferredLocale}>
      <div className="grid min-h-dvh w-full grid-cols-1 bg-background md:grid-cols-2">
        {/* Left: gradient marketing — desktop / tablet only */}
        <aside className="relative hidden min-h-dvh flex-col items-center justify-center overflow-hidden px-6 py-12 text-white md:flex md:py-16">
          <div className="absolute inset-0 bg-auth-hero-atmosphere" aria-hidden />

          <div className="relative z-10 flex w-full max-w-xl flex-col items-center  text-center">
            <div className="relative inline-flex size-40 shrink-0 items-center justify-center overflow-hidden rounded-md sm:size-52">
              <SeageraLogo
                width={300}
                height={300}
                priority
                className="h-full w-full origin-center scale-[1.26] object-contain"
              />
            </div>
            <AuthMarketingHeadline isSv={isSv} variant="panel" />
          </div>
        </aside>

        {/* Right: form column — full viewport on mobile (no gradient), split on md+ */}
        <section className="relative flex min-h-dvh flex-col border-border bg-background md:border-l">
          {/* Mobile: language left, logo right — flat canvas */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-3 md:hidden">
            <AuthLanguageSwitcher locale={preferredLocale} tone="light" />
            <div className="relative inline-flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-sm">
              <SeageraLogo
                width={160}
                height={160}
                className="h-full w-full origin-center scale-[1.22] object-contain"
              />
            </div>
          </div>

          {/* Desktop: language top-right */}
          <div className="hidden shrink-0 justify-end px-4 pt-4 sm:px-6 sm:pt-6 md:flex">
            <AuthLanguageSwitcher locale={preferredLocale} tone="light" />
          </div>

          {/* Mobile: same headline + tagline + legal as gradient panel (locale-aware) */}
          <div className="px-4 pb-2 pt-5 md:hidden">
            <AuthMarketingHeadline isSv={isSv} variant="mobile" />
          </div>

          <div className="flex flex-1 flex-col items-center justify-center px-4 pb-12 pt-2 sm:px-8 sm:pb-16 md:pt-4">
            {children}
          </div>
        </section>
      </div>
    </AuthLocaleProvider>
  );
}
