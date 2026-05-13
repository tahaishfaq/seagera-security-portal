import { redirect } from "next/navigation";

export const metadata = {
  title: "Register | Seagera Security",
};

export default function RegisterPage() {
  redirect("/login");
}
