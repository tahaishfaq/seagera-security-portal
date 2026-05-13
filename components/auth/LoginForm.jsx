"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon } from "lucide-react";
import { signIn, getSession } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAuthLocale } from "@/components/auth/auth-locale-context";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { InputWithAffixes } from "@/components/ui/input-with-affixes";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { defaultDashboardPathForRole } from "@/lib/auth-routes";
import { getTranslator } from "@/lib/i18n";
import { loginSchema } from "@/validations/auth.schema";

/**
 * @param {string | null} raw
 */
function safeCallbackUrl(raw) {
  if (!raw || typeof raw !== "string") return null;
  const decoded = decodeURIComponent(raw.trim());
  if (!decoded.startsWith("/") || decoded.startsWith("//") || decoded.includes("://")) {
    return null;
  }
  return decoded;
}

export function LoginForm() {
  const [formError, setFormError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));
  const locale = useAuthLocale();
  const t = getTranslator(locale);

  return (
    <Card>
      <CardHeader align="center">
        <CardTitle variant="hero">{t("auth.loginTitle")}</CardTitle>
        <CardDescription>{t("auth.loginSubtitle")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Formik
          initialValues={{ email: "", password: "" }}
          validationSchema={loginSchema}
          onSubmit={async (values, { setSubmitting }) => {
            setFormError(null);
            const email = values.email.trim().toLowerCase();
            const result = await signIn("credentials", {
              email,
              password: values.password,
              redirect: false,
            });
            if (result?.error) {
              setFormError(t("auth.invalidCredentials"));
              setSubmitting(false);
              return;
            }
            const session = await getSession();
            const role = session?.user?.role;
            if (!role) {
              setFormError(t("auth.sessionError"));
              setSubmitting(false);
              return;
            }
            const destination = callbackUrl ?? defaultDashboardPathForRole(role);
            window.location.assign(destination);
          }}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-5" aria-busy={isSubmitting}>
              <div className="space-y-2">
                <Label htmlFor="email">{t("auth.emailLabel")}</Label>
                <Field name="email">
                  {({ field, meta }) => (
                    <InputWithAffixes
                      {...field}
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder={t("auth.emailPlaceholder")}
                      startIcon={MailIcon}
                      aria-invalid={meta.touched && meta.error ? true : undefined}
                    />
                  )}
                </Field>
                <ErrorMessage name="email" component="p" className="text-sm text-destructive" />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="password">{t("auth.passwordLabel")}</Label>
                  <Link
                    href="/forgot-password"
                    className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {t("auth.forgotPassword")}
                  </Link>
                </div>
                <Field name="password">
                  {({ field, meta }) => (
                    <InputWithAffixes
                      {...field}
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder={t("auth.passwordPlaceholder")}
                      startIcon={LockIcon}
                      aria-invalid={meta.touched && meta.error ? true : undefined}
                      endAffix={
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          className="text-muted-foreground hover:text-foreground/70 "
                          aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                          aria-pressed={showPassword}
                          onClick={() => setShowPassword((v) => !v)}
                        >
                          {showPassword ? (
                            <EyeOffIcon className="size-5" />
                          ) : (
                            <EyeIcon className="size-5" />
                          )}
                        </Button>
                      }
                    />
                  )}
                </Field>
                <ErrorMessage name="password" component="p" className="text-sm text-destructive" />
              </div>

              {formError ? (
                <p className="text-sm text-destructive" role="alert">
                  {formError}
                </p>
              ) : null}

              <Button type="submit" size="stretch" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Spinner size="sm" aria-hidden className="opacity-90" />
                    {t("auth.signingIn")}
                  </>
                ) : (
                  t("auth.signIn")
                )}
              </Button>
            </Form>
          )}
        </Formik>
      </CardContent>
    </Card>
  );
}
