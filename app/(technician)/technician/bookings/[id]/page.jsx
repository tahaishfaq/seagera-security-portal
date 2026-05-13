import Link from "next/link";
import { format } from "date-fns";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { BookingPatchForm } from "@/components/bookings/BookingPatchForm";
import { BookingStatusBadge } from "@/components/admin/BookingStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ROLES } from "@/constants/roles";
import { formatBookingType } from "@/lib/booking-display";
import { getBookingById } from "@/lib/data/bookings";
import { canAccessBooking } from "@/lib/permissions";

/**
 * @param {{ params: Promise<{ id: string }> }} props
 */
export async function generateMetadata(props) {
  const { id } = await props.params;
  return {
    title: `Booking ${id.slice(0, 8)} | Seagera Security`,
  };
}

/**
 * @param {{ params: Promise<{ id: string }> }} props
 */
export default async function Page(props) {
  const session = await auth();
  if (session?.user?.role !== ROLES.TECHNICIAN) {
    redirect("/login");
  }

  const { id } = await props.params;
  const booking = await getBookingById(id);
  if (!booking) notFound();

  const canAccess = canAccessBooking(
    {
      id: session.user.id,
      role: session.user.role,
      customerId: session.user.customerId,
    },
    booking
  );
  if (!canAccess) {
    notFound();
  }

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
          <Link href="/technician/bookings">Back to list</Link>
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
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Customer</p>
                <p className="mt-1">{booking.customer?.companyName ?? booking.lead?.companyName ?? "—"}</p>
              </div>
              {booking.relatedTicket ? (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Related ticket</p>
                  <p className="mt-1 font-mono text-xs">{booking.relatedTicket.ticketNumber}</p>
                  <p className="mt-1 text-muted-foreground">{booking.relatedTicket.subject}</p>
                </div>
              ) : null}
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Assigned to</p>
                <p className="mt-1">{booking.assignedTechnician?.name ?? booking.assignedTechnician?.email ?? "—"}</p>
              </div>
            </CardContent>
          </Card>

          <BookingPatchForm
            bookingId={booking.id}
            role={ROLES.TECHNICIAN}
            initialStatus={booking.status}
            initialNotes={booking.notes}
            initialAssignedTechnicianId={booking.assignedTechnicianId}
          />
        </div>
      </div>
    </div>
  );
}
