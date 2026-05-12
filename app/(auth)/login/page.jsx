import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Login | Seagera Security",
};

export default function LoginPage() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <LoginForm />
    </div>
  );
}
