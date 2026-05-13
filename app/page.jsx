import Link from "next/link";
import { SeageraLogo } from "@/components/brand/SeageraLogo";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/constants/brand";

export const metadata = {
  title: BRAND.name,
  description: `${BRAND.taglineSv} — ${BRAND.taglineEn}`,
};

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-border/80 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-3 transition-opacity hover:opacity-90"
          >
            <SeageraLogo width={44} height={44} priority className="max-h-11" />
            <span className="text-sm font-semibold tracking-tight text-[#0a1128] sm:text-base">
              {BRAND.name}
            </span>
          </Link>
          <Button asChild size="default">
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        <section className="relative flex flex-1 flex-col items-center justify-center px-4 py-16 sm:px-6 sm:py-24">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(185,28,28,0.12),transparent_55%),radial-gradient(ellipse_60%_40%_at_80%_60%,rgba(245,158,11,0.08),transparent_50%)]"
            aria-hidden
          />
          <div className="relative flex max-w-2xl flex-col items-center text-center">
            <SeageraLogo width={220} height={220} priority className="mb-8 max-w-[min(220px,70vw)]" />
            <h1 className="text-balance text-3xl font-semibold tracking-tight text-[#0a1128] sm:text-4xl md:text-5xl">
              {BRAND.name}
            </h1>
            <p className="mt-4 text-lg font-medium text-[#b91c1c] sm:text-xl">
              {BRAND.taglineSv}
            </p>
            <p className="mt-1 text-base text-muted-foreground sm:text-lg">
              {BRAND.taglineEn}
            </p>
            <p className="mt-6 max-w-md text-pretty text-sm text-muted-foreground sm:text-base">
              {BRAND.legalLine}
            </p>
            <div className="mt-10">
              <Button asChild size="lg" className="min-w-56 bg-[#0a1128] hover:bg-[#0a1128]/90">
                <Link href="/login">Sign in</Link>
              </Button>
            </div>
            <p className="mt-8 text-xs text-muted-foreground">
              One secure login for administrators, technicians, and customers. Self-service registration is not
              available.
            </p>
          </div>
        </section>

        <section className="border-t border-border bg-muted/30 py-14">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:grid-cols-3 sm:px-6">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-[#b91c1c]">
                Operations
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                CRM, tickets, bookings, and service reports in one workspace for your team.
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-[#b91c1c]">
                Customer portal
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Customers follow cases, documents, and visits with clear, role-appropriate access.
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-[#b91c1c]">
                Built for Sweden
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Swedish-first experience with bilingual support where it matters for your organisation.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
      </footer>
    </div>
  );
}
