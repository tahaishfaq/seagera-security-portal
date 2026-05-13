import Link from "next/link";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ROLES } from "@/constants/roles";
import { redirect } from "next/navigation";

export const metadata = {
  title: "New customer | Seagera Security",
};

export default async function Page() {
  const session = await auth();
  if (session?.user?.role !== ROLES.ADMIN) {
    redirect("/login");
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">New customer</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Create flow will use Formik + Yup and POST <span className="font-mono">/api/customers</span> in a follow-up.
        </p>
      </div>
      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Not available yet</CardTitle>
          <CardDescription>Use seed data or add customers via Prisma until this form ships.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" asChild>
            <Link href="/admin/customers">Back to customers</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
