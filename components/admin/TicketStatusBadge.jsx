import { Badge } from "@/components/ui/badge";
import { formatTicketStatus, ticketStatusBadgeVariant } from "@/lib/ticket-display";

/** @param {{ status: string }} props */
export function TicketStatusBadge({ status }) {
  return <Badge variant={ticketStatusBadgeVariant(status)}>{formatTicketStatus(status)}</Badge>;
}
