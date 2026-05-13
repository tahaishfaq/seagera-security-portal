import Link from "next/link";
import { format } from "date-fns";
import { auth } from "@/lib/auth";
import { LeadStatusBadge } from "@/components/admin/LeadStatusBadge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ROLES } from "@/constants/roles";
import { listAdminLeads } from "@/lib/data/leads";
import { formatLeadSource } from "@/lib/lead-display";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Leads | Seagera Security",
};

export default async function Page() {
  const session = await auth();
  if (session?.user?.role !== ROLES.ADMIN) {
    redirect("/login");
  }

  const leads = await listAdminLeads();

  const fmtDate = (d) => (d ? format(new Date(d), "yyyy-MM-dd") : "—");

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Leads</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {leads.length} record{leads.length === 1 ? "" : "s"} (up to 500, newest activity first).
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/leads/new">New lead</Link>
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Follow-up</TableHead>
              <TableHead>Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  No leads yet. Create one or run the database seed.
                </TableCell>
              </TableRow>
            ) : (
              leads.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <Link
                      href={`/admin/leads/${row.id}`}
                      className="font-medium text-foreground underline-offset-4 hover:underline"
                    >
                      {row.companyName}
                    </Link>
                    {row.convertedCustomerId ? (
                      <span className="ml-2 text-xs text-muted-foreground">(converted)</span>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{row.contactPerson}</TableCell>
                  <TableCell className="max-w-[12rem] truncate text-muted-foreground">{row.email}</TableCell>
                  <TableCell className="text-muted-foreground">{formatLeadSource(row.source)}</TableCell>
                  <TableCell>
                    <LeadStatusBadge status={row.status} />
                  </TableCell>
                  <TableCell className="tabular-nums text-muted-foreground">{fmtDate(row.followUpDate)}</TableCell>
                  <TableCell className="tabular-nums text-muted-foreground text-xs">
                    {fmtDate(row.updatedAt)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
