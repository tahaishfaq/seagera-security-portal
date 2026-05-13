import { Badge } from "@/components/ui/badge";
import { formatTicketPriority, ticketPriorityBadgeVariant } from "@/lib/ticket-display";

/** @param {{ priority: string }} props */
export function TicketPriorityBadge({ priority }) {
  return <Badge variant={ticketPriorityBadgeVariant(priority)}>{formatTicketPriority(priority)}</Badge>;
}
