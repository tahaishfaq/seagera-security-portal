import { Badge } from "@/components/ui/badge";
import {
  customerStatusBadgeVariant,
  formatCustomerStatus,
} from "@/lib/customer-display";

/** @param {{ status: string }} props */
export function CustomerStatusBadge({ status }) {
  return (
    <Badge variant={customerStatusBadgeVariant(status)}>
      {formatCustomerStatus(status)}
    </Badge>
  );
}
