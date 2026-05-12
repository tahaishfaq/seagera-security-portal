"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { normalizeLocale } from "@/lib/i18n";

/**
 * @param {{
 *   initialLocale: string;
 *   labels: {
 *     languageSection: string;
 *     languageDescription: string;
 *     languageLabel: string;
 *     languageEnglish: string;
 *     languageSwedish: string;
 *     save: string;
 *     saving: string;
 *     saved: string;
 *     error: string;
 *   };
 * }} props
 */
function LanguagePreferenceFormInner({ initialLocale, labels }) {
  const { update } = useSession();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [value, setValue] = useState(initialLocale);
  const [status, setStatus] = useState(null);

  async function onSubmit(e) {
    e.preventDefault();
    setStatus(null);
    const res = await fetch("/api/users/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: value }),
    });
    if (!res.ok) {
      setStatus({ type: "error", text: labels.error });
      return;
    }
    await update({ locale: value });
    startTransition(() => {
      router.refresh();
    });
    setStatus({ type: "ok", text: labels.saved });
  }

  const busy = isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{labels.languageSection}</CardTitle>
        <CardDescription>{labels.languageDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="flex max-w-md flex-col gap-4" onSubmit={onSubmit}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="locale-select">{labels.languageLabel}</Label>
            <Select
              disabled={busy}
              value={value}
              onValueChange={(v) => setValue(normalizeLocale(v))}
            >
              <SelectTrigger id="locale-select" className="w-full max-w-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">{labels.languageEnglish}</SelectItem>
                <SelectItem value="sv">{labels.languageSwedish}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={busy}>
              {busy ? labels.saving : labels.save}
            </Button>
            {status?.type === "ok" ? (
              <p className="text-sm text-muted-foreground">{status.text}</p>
            ) : null}
            {status?.type === "error" ? (
              <p className="text-sm text-destructive">{status.text}</p>
            ) : null}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

/**
 * @param {{
 *   locale: string;
 *   labels: {
 *     languageSection: string;
 *     languageDescription: string;
 *     languageLabel: string;
 *     languageEnglish: string;
 *     languageSwedish: string;
 *     save: string;
 *     saving: string;
 *     saved: string;
 *     error: string;
 *   };
 * }} props
 */
export function LanguagePreferenceForm({ locale, labels }) {
  const initialLocale = normalizeLocale(locale);

  return (
    <LanguagePreferenceFormInner
      key={initialLocale}
      initialLocale={initialLocale}
      labels={labels}
    />
  );
}
