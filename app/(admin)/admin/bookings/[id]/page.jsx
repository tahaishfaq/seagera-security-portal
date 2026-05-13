import Link from "next/link";
import { format } from "date-fns";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { BookingPatchForm } from "@/components/bookings/BookingPatchForm";
import { BookingStatusBadge } from "@/components/admin/BookingStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ROLES } from "@/constants/roles";
import { formatBookingType } from "@/lib/booking-display";
import { getBookingById, listAssignableStaffForBookings } from "@/lib/data/bookings";
import { prisma } from "@/lib/prisma";

/**
 * @param {{ params: Promise<{ id: string }> }} props
 */
export async function generateMetadata(props) {
  const { id } = await props.params;
  const row = await prisma.booking.findUnique({
    where: { id },
    select: { bookingNumber: true, bookingType: true },
  });
  return {
    title: row
      ? `${row.bookingNumber} · ${formatBookingType(row.bookingType)} | Seagera Security`
      : "Booking | Seagera Security",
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
  const [booking, assignableUsers] = await Promise.all([
    getBookingById(id),
    listAssignableStaffForBookings(),
  ]);
  if (!booking) notFound();

  const fmtDateTime = (d) => (d ? format(new Date(d), "yyyy-MM-dd HH:mm") : "—");
  const authorLabel = (u) => u?.name ?? u?.email ?? u?.id ?? "Unknown";

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-sm text-muted-foreground">{booking.bookingNumber}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
            {formatBookingType(booking.bookingType)}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <BookingStatusBadge status={booking.status} />
            <Badge variant="outline">{format(new Date(booking.date), "yyyy-MM-dd")}</Badge>
            <Badge variant="outline">
              {booking.startTime} - {booking.endTime}
            </Badge>
          </div>
        </div>
        <Button variant="outline" asChild>
          <Link href="/admin/bookings">Back to list</Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Address</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {booking.address}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {booking.notes?.trim() ? booking.notes : "No notes yet."}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Context</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {booking.customer ? (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Customer</p>
                  <Link
                    href={`/admin/customers/${booking.customer.id}`}
                    className="mt-1 block font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    {booking.customer.companyName}
                  </Link>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">{booking.customer.customerNumber}</p>
                  <p className="mt-1 text-muted-foreground">{booking.customer.email}</p>
                </div>
              ) : null}
              {booking.lead ? (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Lead</p>
                  <Link
                    href={`/admin/leads/${booking.lead.id}`}
                    className="mt-1 block font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    {booking.lead.companyName}
                  </Link>
                  <p className="mt-1 text-muted-foreground">{booking.lead.email}</p>
                </div>
              ) : null}
              {booking.relatedTicket ? (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Related ticket</p>
                  <Link
                    href={`/admin/tickets/${booking.relatedTicket.id}`}
                    className="mt-1 block font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    {booking.relatedTicket.ticketNumber}
                  </Link>
                  <p className="mt-1 text-muted-foreground">{booking.relatedTicket.subject}</p>
                </div>
              ) : null}
              <Separator />
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Assigned to</p>
                <p className="mt-1">
                  {booking.assignedTechnician ? authorLabel(booking.assignedTechnician) : "Unassigned"}
                </p>
              </div>
              {booking.createdBy ? (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Created by</p>
                  <p className="mt-1">{authorLabel(booking.createdBy)}</p>
                </div>
              ) : null}
              <Separator />
              <div className="space-y-2 tabular-nums text-muted-foreground">
                <div className="flex justify-between gap-4">
                  <span>Created</span>
                  <span>{fmtDateTime(booking.createdAt)}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>Updated</span>
                  <span>{fmtDateTime(booking.updatedAt)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <BookingPatchForm
            bookingId={booking.id}
            role={ROLES.ADMIN}
            initialStatus={booking.status}
            initialNotes={booking.notes}
            initialAssignedTechnicianId={booking.assignedTechnicianId}
            assignableUsers={assignableUsers}
          />

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Activity counts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">Service reports</span>
                <span className="font-medium tabular-nums">{booking._count.serviceReports}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Documents</span>
                <span className="font-medium tabular-nums">{booking._count.documents}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
