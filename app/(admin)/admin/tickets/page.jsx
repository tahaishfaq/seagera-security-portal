import Link from "next/link";
import { format } from "date-fns";
import { auth } from "@/lib/auth";
import { TicketPriorityBadge } from "@/components/admin/TicketPriorityBadge";
import { TicketStatusBadge } from "@/components/admin/TicketStatusBadge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ROLES } from "@/constants/roles";
import { listAdminTickets } from "@/lib/data/tickets";
import { formatTicketSource } from "@/lib/ticket-display";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Tickets | Seagera Security",
};

export default async function Page() {
  const session = await auth();
  if (session?.user?.role !== ROLES.ADMIN) {
    redirect("/login");
  }

  const tickets = await listAdminTickets();

  const fmtDateTime = (d) => (d ? format(new Date(d), "yyyy-MM-dd HH:mm") : "—");

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Tickets</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {tickets.length} ticket{tickets.length === 1 ? "" : "s"} (up to 500, newest activity first). Detail view
            supports status, replies, and internal notes.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/tickets/new">New ticket</Link>
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[8rem]">Number</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Customer / lead</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Assignee</TableHead>
              <TableHead className="text-right">Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tickets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                  No tickets yet. Customer portal or seed data will populate this list.
                </TableCell>
              </TableRow>
            ) : (
              tickets.map((row) => {
                const assignee = row.assignedTo?.name ?? row.assignedTo?.email ?? null;
                return (
                  <TableRow key={row.id}>
                    <TableCell className="font-mono text-xs tabular-nums">{row.ticketNumber}</TableCell>
                    <TableCell className="max-w-[min(18rem,32vw)]">
                      <Link
                        href={`/admin/tickets/${row.id}`}
                        title={row.subject}
                        className="block truncate font-medium text-foreground underline-offset-4 hover:underline"
                      >
                        {row.subject}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {row.customer ? (
                        <Link
                          href={`/admin/customers/${row.customer.id}`}
                          className="text-foreground underline-offset-4 hover:underline"
                        >
                          {row.customer.companyName}
                        </Link>
                      ) : row.lead ? (
                        <Link href={`/admin/leads/${row.lead.id}`} className="text-foreground underline-offset-4 hover:underline">
                          {row.lead.companyName}
                          <span className="ml-1 text-xs text-muted-foreground">(lead)</span>
                        </Link>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{formatTicketSource(row.source)}</TableCell>
                    <TableCell>
                      <TicketPriorityBadge priority={row.priority} />
                    </TableCell>
                    <TableCell>
                      <TicketStatusBadge status={row.status} />
                    </TableCell>
                    <TableCell className="max-w-[10rem] truncate text-sm text-muted-foreground">
                      {assignee ?? "Unassigned"}
                    </TableCell>
                    <TableCell className="text-right text-xs tabular-nums text-muted-foreground">
                      {fmtDateTime(row.updatedAt)}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
