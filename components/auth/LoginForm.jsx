"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import { signIn, getSession } from "next-auth/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema } from "@/validations/auth.schema";
import { defaultDashboardPathForRole } from "@/lib/auth-routes";

export function LoginForm() {
  const [formError, setFormError] = useState(null);

  return (
    <Card className="w-full max-w-md border-border shadow-sm">
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
        <CardDescription>
          Use your Seagera Security account (demo: admin@seagera.test /
          Password123!).
        </CardDescription>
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
              setFormError("Invalid email or password.");
              setSubmitting(false);
              return;
            }
            const session = await getSession();
            const role = session?.user?.role;
            if (!role) {
              setFormError("Could not load session. Try again.");
              setSubmitting(false);
              return;
            }
            window.location.assign(defaultDashboardPathForRole(role));
          }}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Field
                  as={Input}
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.se"
                />
                <ErrorMessage
                  name="email"
                  component="p"
                  className="text-sm text-destructive"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Field
                  as={Input}
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                />
                <ErrorMessage
                  name="password"
                  component="p"
                  className="text-sm text-destructive"
                />
              </div>
              {formError ? (
                <p className="text-sm text-destructive" role="alert">
                  {formError}
                </p>
              ) : null}
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Signing in…" : "Sign in"}
              </Button>
            </Form>
          )}
        </Formik>
      </CardContent>
    </Card>
  );
}
