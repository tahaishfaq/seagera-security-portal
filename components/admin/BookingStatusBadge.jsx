import { Badge } from "@/components/ui/badge";
import { bookingStatusBadgeVariant, formatBookingStatus } from "@/lib/booking-display";

/** @param {{ status: string }} props */
export function BookingStatusBadge({ status }) {
  return <Badge variant={bookingStatusBadgeVariant(status)}>{formatBookingStatus(status)}</Badge>;
}
