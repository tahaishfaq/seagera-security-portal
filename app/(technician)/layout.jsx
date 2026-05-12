import { AppShell } from "@/components/layout/AppShell";
import { ProtectedShell } from "@/components/layout/ProtectedShell";
import { TECHNICIAN_NAV } from "@/constants/navigation";
import { auth } from "@/lib/auth";
import { getTranslator, normalizeLocale } from "@/lib/i18n";

export default async function TechnicianLayout({ children }) {
  const session = await auth();
  const locale = normalizeLocale(session?.user?.locale);
  const t = getTranslator(locale);
  const nav = TECHNICIAN_NAV.map(({ href, icon, labelKey }) => ({
    href,
    icon,
    label: t(labelKey),
  }));

  return (
    <ProtectedShell>
      <AppShell title={t("shell.technician")} nav={nav}>
        {children}
      </AppShell>
    </ProtectedShell>
  );
}
