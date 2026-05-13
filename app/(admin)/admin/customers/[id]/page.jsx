import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { CustomerStatusBadge } from "@/components/admin/CustomerStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ROLES } from "@/constants/roles";
import { formatSystemType } from "@/lib/customer-display";
import { getAdminCustomerById } from "@/lib/data/customers";
import { prisma } from "@/lib/prisma";
import { format } from "date-fns";

/**
 * @param {{ params: Promise<{ id: string }> }} props
 */
export async function generateMetadata(props) {
  const { id } = await Promise.resolve(props.params);
  const row = await prisma.customer.findUnique({
    where: { id },
    select: { companyName: true },
  });
  return {
    title: row ? `${row.companyName} | Seagera Security` : "Customer | Seagera Security",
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

  const { id } = await Promise.resolve(props.params);
  const customer = await getAdminCustomerById(id);
  if (!customer) {
    notFound();
  }

  const fmtDate = (d) => (d ? format(new Date(d), "yyyy-MM-dd") : "—");

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-mono text-muted-foreground">{customer.customerNumber}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
            {customer.companyName}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <CustomerStatusBadge status={customer.status} />
            <Badge variant="outline">{formatSystemType(customer.systemType)}</Badge>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href="/admin/customers">Back to list</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Company & contact</CardTitle>
            <CardDescription>Primary CRM fields</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Contact person
              </p>
              <p className="mt-1 text-sm">{customer.contactPerson}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Email</p>
              <p className="mt-1 text-sm">{customer.email}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Phone</p>
              <p className="mt-1 text-sm">{customer.phone}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Country</p>
              <p className="mt-1 text-sm">{customer.country}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Address</p>
              <p className="mt-1 text-sm">
                {customer.address}, {customer.postalCode} {customer.city}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Activity</CardTitle>
            <CardDescription>Linked records</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-muted-foreground">Tickets</span>
              <span className="font-medium tabular-nums">{customer._count.tickets}</span>
            </div>
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-muted-foreground">Bookings</span>
              <span className="font-medium tabular-nums">{customer._count.bookings}</span>
            </div>
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-muted-foreground">Service reports</span>
              <span className="font-medium tabular-nums">{customer._count.serviceReports}</span>
            </div>
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-muted-foreground">Documents</span>
              <span className="font-medium tabular-nums">{customer._count.documents}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Contracts</span>
              <span className="font-medium tabular-nums">{customer._count.contracts}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monitoring & partners</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Monitoring center no.
              </p>
              <p className="mt-1">{customer.monitoringCenterCustomerNumber ?? "—"}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Partner</p>
              <p className="mt-1">{customer.monitoringCenterPartner ?? "—"}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Patrol company</p>
              <p className="mt-1">{customer.patrolCompany ?? "—"}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Service schedule</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Last service</span>
              <span>{fmtDate(customer.lastServiceDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Next service</span>
              <span>{fmtDate(customer.nextServiceDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Interval (months)</span>
              <span>{customer.serviceIntervalMonths ?? "—"}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {customer.contacts.length > 0 ? (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Contacts</CardTitle>
            <CardDescription>People linked to this customer</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Primary</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customer.contacts.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell className="text-muted-foreground">{row.roleTitle ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{row.email ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{row.phone ?? "—"}</TableCell>
                    <TableCell>{row.isPrimary ? <Badge variant="secondary">Primary</Badge> : "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : null}

      {customer.internalNotes ? (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Internal notes</CardTitle>
            <CardDescription>Visible to admin and staff only</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">{customer.internalNotes}</p>
          </CardContent>
        </Card>
      ) : null}

      {customer.createdBy ? (
        <>
          <Separator className="my-6" />
          <p className="text-xs text-muted-foreground">
            Created by {customer.createdBy.name ?? customer.createdBy.email ?? customer.createdBy.id}
          </p>
        </>
      ) : null}
    </div>
  );
}
