import { prisma } from "@/lib/prisma";

const pad = (n) => String(n).padStart(4, "0");

/**
 * MVP: count-based readable numbers. TODO: transaction-safe sequence table for production.
 * @param {"customer"|"ticket"|"booking"|"serviceReport"} kind
 */
export async function generateReadableNumber(kind) {
  switch (kind) {
    case "customer": {
      const count = await prisma.customer.count();
      return `CUST-${pad(count + 1)}`;
    }
    case "ticket": {
      const count = await prisma.ticket.count();
      return `TCK-${pad(count + 1)}`;
    }
    case "booking": {
      const count = await prisma.booking.count();
      return `BOOK-${pad(count + 1)}`;
    }
    case "serviceReport": {
      const count = await prisma.serviceReport.count();
      return `SRV-${pad(count + 1)}`;
    }
    default:
      throw new Error(`Unknown kind: ${kind}`);
  }
}
