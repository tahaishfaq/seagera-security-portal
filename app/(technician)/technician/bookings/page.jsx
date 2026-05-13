import Link from "next/link";
import { format } from "date-fns";
import { auth } from "@/lib/auth";
import { BookingStatusBadge } from "@/components/admin/BookingStatusBadge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ROLES } from "@/constants/roles";
import { formatBookingType } from "@/lib/booking-display";
import { listTechnicianBookings } from "@/lib/data/bookings";
import { redirect } from "next/navigation";

export const metadata = {
  title: "My bookings | Seagera Security",
};

export default async function Page() {
  const session = await auth();
  if (session?.user?.role !== ROLES.TECHNICIAN) {
    redirect("/login");
  }

  const bookings = await listTechnicianBookings(session.user.id);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">My bookings</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {bookings.length} assigned booking{bookings.length === 1 ? "" : "s"}.
      </p>

      <div className="mt-6 rounded-xl border border-border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[8rem]">Number</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Address</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  No assigned bookings right now.
                </TableCell>
              </TableRow>
            ) : (
              bookings.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-mono text-xs tabular-nums">
                    <Link
                      href={`/technician/bookings/${row.id}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {row.bookingNumber}
                    </Link>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatBookingType(row.bookingType)}</TableCell>
                  <TableCell className="max-w-[14rem] truncate text-sm text-muted-foreground">
                    {row.customer?.companyName ?? row.lead?.companyName ?? "—"}
                  </TableCell>
                  <TableCell className="text-sm tabular-nums text-muted-foreground">
                    {format(new Date(row.date), "yyyy-MM-dd")}
                  </TableCell>
                  <TableCell className="text-sm tabular-nums text-muted-foreground">
                    {row.startTime} - {row.endTime}
                  </TableCell>
                  <TableCell>
                    <BookingStatusBadge status={row.status} />
                  </TableCell>
                  <TableCell className="max-w-[20rem] truncate text-sm text-muted-foreground">{row.address}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
