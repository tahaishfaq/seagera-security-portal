import Link from "next/link";
import { format } from "date-fns";
import { auth } from "@/lib/auth";
import { BookingStatusBadge } from "@/components/admin/BookingStatusBadge";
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
import { formatBookingType } from "@/lib/booking-display";
import { listAdminBookings } from "@/lib/data/bookings";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Bookings | Seagera Security",
};

export default async function Page() {
  const session = await auth();
  if (session?.user?.role !== ROLES.ADMIN) {
    redirect("/login");
  }

  const bookings = await listAdminBookings();
  const fmtDate = (d) => (d ? format(new Date(d), "yyyy-MM-dd") : "—");

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Bookings</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {bookings.length} booking{bookings.length === 1 ? "" : "s"} (up to 500, newest schedule first).
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/bookings/new">New booking</Link>
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[8rem]">Number</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Customer / lead</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Assignee</TableHead>
              <TableHead className="text-right">Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                  No bookings yet. Create your first booking to schedule work.
                </TableCell>
              </TableRow>
            ) : (
              bookings.map((row) => {
                const assignee = row.assignedTechnician?.name ?? row.assignedTechnician?.email ?? "Unassigned";
                return (
                  <TableRow key={row.id}>
                    <TableCell className="font-mono text-xs tabular-nums">
                      <Link
                        href={`/admin/bookings/${row.id}`}
                        className="underline-offset-4 hover:underline"
                      >
                        {row.bookingNumber}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatBookingType(row.bookingType)}</TableCell>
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
                    <TableCell className="text-sm tabular-nums text-muted-foreground">{fmtDate(row.date)}</TableCell>
                    <TableCell className="text-sm tabular-nums text-muted-foreground">
                      {row.startTime} - {row.endTime}
                    </TableCell>
                    <TableCell>
                      <BookingStatusBadge status={row.status} />
                    </TableCell>
                    <TableCell className="max-w-[10rem] truncate text-sm text-muted-foreground">{assignee}</TableCell>
                    <TableCell className="text-right text-xs tabular-nums text-muted-foreground">
                      {format(new Date(row.updatedAt), "yyyy-MM-dd HH:mm")}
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
