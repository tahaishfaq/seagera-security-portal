/** @param {string} status */
export function formatTicketStatus(status) {
  const labels = {
    NEW: "New",
    OPEN: "Open",
    WAITING_FOR_CUSTOMER: "Waiting for customer",
    ASSIGNED_TO_TECHNICIAN: "Assigned to technician",
    ESCALATED_TO_ADMIN: "Escalated to admin",
    RESOLVED: "Resolved",
    CLOSED: "Closed",
  };
  return labels[status] ?? status;
}

/** @param {string} status */
export function ticketStatusBadgeVariant(status) {
  switch (status) {
    case "CLOSED":
    case "RESOLVED":
      return "secondary";
    case "ESCALATED_TO_ADMIN":
      return "destructive";
    case "OPEN":
    case "ASSIGNED_TO_TECHNICIAN":
      return "default";
    case "NEW":
    case "WAITING_FOR_CUSTOMER":
    default:
      return "outline";
  }
}

/** @param {string} priority */
export function formatTicketPriority(priority) {
  const labels = {
    LOW: "Low",
    MEDIUM: "Medium",
    HIGH: "High",
    URGENT: "Urgent",
  };
  return labels[priority] ?? priority;
}

/** @param {string} priority */
export function ticketPriorityBadgeVariant(priority) {
  switch (priority) {
    case "URGENT":
      return "destructive";
    case "HIGH":
      return "default";
    case "MEDIUM":
      return "secondary";
    case "LOW":
    default:
      return "outline";
  }
}

/** @param {string} source */
export function formatTicketSource(source) {
  const labels = {
    PORTAL: "Portal",
    EMAIL: "Email",
    ADMIN: "Admin",
    MONITORING_CENTER: "Monitoring center",
    PATROL_COMPANY: "Patrol company",
    WEBSITE: "Website",
  };
  return labels[source] ?? source;
}

/** @param {string} visibility */
export function formatReplyVisibility(visibility) {
  return visibility === "INTERNAL" ? "Internal" : "Public";
}

/** @param {string} replyAs */
export function formatReplyAs(replyAs) {
  const labels = {
    ADMIN: "Admin",
    SUPPORT: "Support",
    TECHNICIAN: "Technician",
  };
  return labels[replyAs] ?? replyAs;
}
