import Link from "next/link";
import { format } from "date-fns";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LeadDetailPatchForm } from "@/components/admin/LeadDetailPatchForm";
import { LeadStatusBadge } from "@/components/admin/LeadStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ROLES } from "@/constants/roles";
import { getAdminLeadById } from "@/lib/data/leads";
import { formatLeadSource } from "@/lib/lead-display";
import { prisma } from "@/lib/prisma";

/**
 * @param {{ params: Promise<{ id: string }> }} props
 */
export async function generateMetadata(props) {
  const { id } = await props.params;
  const row = await prisma.lead.findUnique({
    where: { id },
    select: { companyName: true },
  });
  return {
    title: row ? `${row.companyName} | Seagera Security` : "Lead | Seagera Security",
  };
}

/**
 * @param {{ params: Promise<{ id: string }> }} props
 */
export default async function Page(props) {
  const session = await auth();
  if (session?.user?.role !== ROLES.ADMIN) {
    redirect("/login");
  }

  const { id } = await props.params;
  const lead = await getAdminLeadById(id);
  if (!lead) {
    notFound();
  }

  const fmtDate = (d) => (d ? format(new Date(d), "yyyy-MM-dd") : "—");
  const followUpInput = lead.followUpDate ? format(new Date(lead.followUpDate), "yyyy-MM-dd") : "";

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{lead.companyName}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <LeadStatusBadge status={lead.status} />
            <Badge variant="outline">{formatLeadSource(lead.source)}</Badge>
            {lead.convertedCustomer ? (
              <Badge variant="secondary" asChild>
                <Link href={`/admin/customers/${lead.convertedCustomer.id}`}>
                  Customer {lead.convertedCustomer.customerNumber}
                </Link>
              </Badge>
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href="/admin/leads">Back to list</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Contact</CardTitle>
            <CardDescription>How to reach this lead</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Contact person</p>
              <p className="mt-1 text-sm">{lead.contactPerson}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Email</p>
              <p className="mt-1 text-sm">{lead.email}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Phone</p>
              <p className="mt-1 text-sm">{lead.phone ?? "—"}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Follow-up</p>
              <p className="mt-1 text-sm tabular-nums">{fmtDate(lead.followUpDate)}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Address</p>
              <p className="mt-1 text-sm">{lead.address ?? "—"}</p>
            </div>
            {lead.photoUrl ? (
              <div className="sm:col-span-2">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Photo</p>
                <p className="mt-1 text-sm">
                  <a href={lead.photoUrl} className="text-primary underline-offset-4 hover:underline" target="_blank" rel="noreferrer">
                    {lead.photoUrl}
                  </a>
                </p>
              </div>
            ) : null}
            {lead.note ? (
              <div className="sm:col-span-2">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Note</p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{lead.note}</p>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Activity</CardTitle>
              <CardDescription>Linked records</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">Tickets</span>
                <span className="font-medium tabular-nums">{lead._count.tickets}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">Bookings</span>
                <span className="font-medium tabular-nums">{lead._count.bookings}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Contracts</span>
                <span className="font-medium tabular-nums">{lead._count.contracts}</span>
              </div>
            </CardContent>
          </Card>

          <LeadDetailPatchForm
            leadId={lead.id}
            initialStatus={lead.status}
            initialNote={lead.note}
            initialFollowUpDate={followUpInput}
          />
        </div>
      </div>

      <p className="mt-6 text-xs text-muted-foreground">
        Created {fmtDate(lead.createdAt)}
        {lead.updatedAt && lead.updatedAt !== lead.createdAt ? ` · Updated ${fmtDate(lead.updatedAt)}` : ""}
        {lead.createdBy ? (
          <>
            {" "}
            · By {lead.createdBy.name ?? lead.createdBy.email ?? lead.createdBy.id}
          </>
        ) : null}
      </p>
    </div>
  );
}
