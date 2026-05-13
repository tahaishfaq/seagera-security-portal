import Link from "next/link";
import { auth } from "@/lib/auth";
import { NewTicketForm } from "@/components/admin/NewTicketForm";
import { Button } from "@/components/ui/button";
import { ROLES } from "@/constants/roles";
import { listAdminCustomers } from "@/lib/data/customers";
import { listAdminLeads } from "@/lib/data/leads";
import { listAssignableStaffForTickets } from "@/lib/data/tickets";
import { redirect } from "next/navigation";

export const metadata = {
  title: "New ticket | Seagera Security",
};

export default async function Page() {
  const session = await auth();
  if (session?.user?.role !== ROLES.ADMIN) {
    redirect("/login");
  }

  const [customers, leads, assignableUsers] = await Promise.all([
    listAdminCustomers(),
    listAdminLeads(),
    listAssignableStaffForTickets(),
  ]);

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">New ticket</h1>
          <p className="mt-2 text-sm text-muted-foreground">Create a support ticket in the admin workspace.</p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/admin/tickets">Back to list</Link>
        </Button>
      </div>
      <NewTicketForm customers={customers} leads={leads} assignableUsers={assignableUsers} />
    </div>
  );
}
