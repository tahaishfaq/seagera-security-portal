import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Login | Seagera Security",
};

function LoginFallback() {
  return (
    <div className="h-[26rem] w-full max-w-md animate-pulse rounded-2xl border border-border bg-card/90 shadow-[var(--shadow-elevated)]" />
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginForm />
    </Suspense>
  );
}
