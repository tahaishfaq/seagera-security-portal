import Link from "next/link";
import { auth } from "@/lib/auth";
import { NewBookingForm } from "@/components/admin/NewBookingForm";
import { Button } from "@/components/ui/button";
import { ROLES } from "@/constants/roles";
import { listAssignableStaffForBookings } from "@/lib/data/bookings";
import { listAdminCustomers } from "@/lib/data/customers";
import { listAdminLeads } from "@/lib/data/leads";
import { listAdminTickets } from "@/lib/data/tickets";
import { redirect } from "next/navigation";

export const metadata = {
  title: "New booking | Seagera Security",
};

export default async function Page() {
  const session = await auth();
  if (session?.user?.role !== ROLES.ADMIN) {
    redirect("/login");
  }

  const [customers, leads, tickets, assignableUsers] = await Promise.all([
    listAdminCustomers(),
    listAdminLeads(),
    listAdminTickets(),
    listAssignableStaffForBookings(),
  ]);

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">New booking</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Create a booking linked to a customer or lead in the admin workspace.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/admin/bookings">Back to list</Link>
        </Button>
      </div>
      <NewBookingForm
        customers={customers}
        leads={leads}
        tickets={tickets.map((t) => ({ id: t.id, ticketNumber: t.ticketNumber, subject: t.subject }))}
        assignableUsers={assignableUsers}
      />
    </div>
  );
}
