/** @param {string} status */
export function formatCustomerStatus(status) {
  const labels = {
    LEAD: "Lead",
    ACTIVE: "Active",
    CLOSED: "Closed",
    SUSPENDED: "Suspended",
  };
  return labels[status] ?? status;
}

/** @param {string} status */
export function customerStatusBadgeVariant(status) {
  switch (status) {
    case "ACTIVE":
      return "default";
    case "SUSPENDED":
      return "destructive";
    case "CLOSED":
      return "secondary";
    case "LEAD":
    default:
      return "outline";
  }
}

/** @param {string} systemType */
export function formatSystemType(systemType) {
  const labels = {
    ALARM: "Alarm",
    CAMERA: "Camera",
    ALARM_AND_CAMERA: "Alarm & camera",
  };
  return labels[systemType] ?? systemType;
}
