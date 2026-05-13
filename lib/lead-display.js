/** @param {string} source */
export function formatLeadSource(source) {
  const labels = {
    WEBSITE: "Website",
    MANUAL: "Manual",
    EMAIL: "Email",
    PHONE: "Phone",
    DRIVING: "Driving",
  };
  return labels[source] ?? source;
}

/** @param {string} status */
export function formatLeadStatus(status) {
  const labels = {
    NEW: "New",
    CONTACTED: "Contacted",
    INTERESTED: "Interested",
    MEETING_BOOKED: "Meeting booked",
    OFFER_SENT: "Offer sent",
    WON: "Won",
    LOST: "Lost",
    DO_NOT_CONTACT: "Do not contact",
  };
  return labels[status] ?? status;
}

/** @param {string} status */
export function leadStatusBadgeVariant(status) {
  switch (status) {
    case "WON":
      return "default";
    case "LOST":
    case "DO_NOT_CONTACT":
      return "destructive";
    case "OFFER_SENT":
    case "MEETING_BOOKED":
    case "INTERESTED":
      return "secondary";
    case "NEW":
    case "CONTACTED":
    default:
      return "outline";
  }
}
