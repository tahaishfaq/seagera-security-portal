import { Badge } from "@/components/ui/badge";
import { formatLeadStatus, leadStatusBadgeVariant } from "@/lib/lead-display";

/** @param {{ status: string }} props */
export function LeadStatusBadge({ status }) {
  return <Badge variant={leadStatusBadgeVariant(status)}>{formatLeadStatus(status)}</Badge>;
}
