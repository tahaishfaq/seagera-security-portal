import { auth } from "@/lib/auth";
import { getLanguageFormLabels, getTranslator, normalizeLocale } from "@/lib/i18n";
import { LanguagePreferenceForm } from "./LanguagePreferenceForm";

export async function buildAccountSettingsMetadata() {
  const session = await auth();
  const t = getTranslator(normalizeLocale(session?.user?.locale));
  return { title: t("settings.pageTitle") };
}

export async function AccountSettingsView() {
  const session = await auth();
  const locale = normalizeLocale(session?.user?.locale);
  const t = getTranslator(locale);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        {t("settings.pageTitle")}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("settings.intro")}</p>
      <div className="mt-8 max-w-xl">
        <LanguagePreferenceForm
          locale={locale}
          labels={getLanguageFormLabels(t)}
        />
      </div>
    </div>
  );
}
