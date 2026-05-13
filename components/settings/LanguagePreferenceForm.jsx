"use client";

import { GlobalLanguageSwitcher } from "@/components/common/GlobalLanguageSwitcher";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { normalizeLocale } from "@/lib/i18n";

/**
 * @param {{
 *   locale: string;
 *   labels: {
 *     languageSection: string;
 *     languageDescription: string;
 *   };
 * }} props
 */
export function LanguagePreferenceForm({ locale, labels }) {
  const initialLocale = normalizeLocale(locale);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{labels.languageSection}</CardTitle>
        <CardDescription>{labels.languageDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <GlobalLanguageSwitcher locale={initialLocale} mode="session" />
      </CardContent>
    </Card>
  );
}
