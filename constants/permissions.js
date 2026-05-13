/**
 * Permission matrix (server is authoritative — always re-check in API routes).
 *
 * | Capability | ADMIN | TECHNICIAN | CUSTOMER |
 * |------------|-------|------------|----------|
 * | Customer record (CRM) | full | linked via assigned ticket/booking/service report | own `customerId` only |
 * | Lead | full | created by self | no |
 * | Ticket | full | assigned or created by self | own customer’s tickets |
 * | Booking | full | assigned technician | own customer’s bookings |
 * | Service report — manage | full | own `technicianId` | no |
 * | Document | full | full (internal review) | `CUSTOMER_VISIBLE` + own customer |
 * | Internal ticket notes | yes | yes | no |
 *
 * Helpers in `lib/permissions.js` implement the above. Adjust when product rules change.
 */

export const PERMISSION_SECTIONS = {
  ADMIN: "/admin",
  TECHNICIAN: "/technician",
  CUSTOMER: "/portal",
};
