/** @param {string} status */
export function formatBookingStatus(status) {
  const labels = {
    SCHEDULED: "Scheduled",
    CONFIRMED: "Confirmed",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
    NO_SHOW: "No-show",
  };
  return labels[status] ?? status;
}

/** @param {string} status */
export function bookingStatusBadgeVariant(status) {
  switch (status) {
    case "COMPLETED":
      return "secondary";
    case "CANCELLED":
    case "NO_SHOW":
      return "destructive";
    case "CONFIRMED":
      return "default";
    case "SCHEDULED":
    default:
      return "outline";
  }
}

/** @param {string} bookingType */
export function formatBookingType(bookingType) {
  const labels = {
    NEW_CUSTOMER_PRESENTATION: "New customer presentation",
    INSTALLATION: "Installation",
    SERVICE_VISIT: "Service visit",
    MAINTENANCE: "Maintenance",
    MEETING: "Meeting",
    EMERGENCY_VISIT: "Emergency visit",
    FOLLOW_UP: "Follow-up",
  };
  return labels[bookingType] ?? bookingType;
}
