import { auth } from "@/lib/auth";
import { NewLeadForm } from "@/components/admin/NewLeadForm";
import { Button } from "@/components/ui/button";
import { ROLES } from "@/constants/roles";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata = {
  title: "New lead | Seagera Security",
};

export default async function Page() {
  const session = await auth();
  if (session?.user?.role !== ROLES.ADMIN) {
    redirect("/login");
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">New lead</h1>
          <p className="mt-2 text-sm text-muted-foreground">Add a prospect to the pipeline.</p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/admin/leads">Back to list</Link>
        </Button>
      </div>
      <NewLeadForm />
    </div>
  );
}
