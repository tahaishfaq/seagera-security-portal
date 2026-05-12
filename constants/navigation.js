/** @type {{ href: string; labelKey: string; icon: string }[]} */
export const ADMIN_NAV = [
  { href: "/admin/dashboard", labelKey: "nav.admin.dashboard", icon: "LayoutDashboard" },
  { href: "/admin/customers", labelKey: "nav.admin.customers", icon: "Users" },
  { href: "/admin/leads", labelKey: "nav.admin.leads", icon: "Target" },
  { href: "/admin/inbox", labelKey: "nav.admin.inbox", icon: "Inbox" },
  { href: "/admin/tickets", labelKey: "nav.admin.tickets", icon: "Ticket" },
  { href: "/admin/bookings", labelKey: "nav.admin.bookings", icon: "Calendar" },
  { href: "/admin/service-reports", labelKey: "nav.admin.serviceReports", icon: "ClipboardList" },
  { href: "/admin/documents", labelKey: "nav.admin.documents", icon: "FolderOpen" },
  { href: "/admin/contracts", labelKey: "nav.admin.contracts", icon: "FileSignature" },
  { href: "/admin/settings", labelKey: "nav.admin.settings", icon: "Settings" },
];

/** @type {{ href: string; labelKey: string; icon: string }[]} */
export const TECHNICIAN_NAV = [
  { href: "/technician/dashboard", labelKey: "nav.technician.dashboard", icon: "LayoutDashboard" },
  { href: "/technician/bookings", labelKey: "nav.technician.bookings", icon: "Calendar" },
  { href: "/technician/tickets", labelKey: "nav.technician.tickets", icon: "Ticket" },
  { href: "/technician/service-reports", labelKey: "nav.technician.serviceReports", icon: "ClipboardList" },
  { href: "/technician/settings", labelKey: "nav.technician.settings", icon: "Settings" },
];

/** @type {{ href: string; labelKey: string; icon: string }[]} */
export const PORTAL_NAV = [
  { href: "/portal/dashboard", labelKey: "nav.portal.dashboard", icon: "LayoutDashboard" },
  { href: "/portal/tickets", labelKey: "nav.portal.tickets", icon: "Ticket" },
  { href: "/portal/tickets/new", labelKey: "nav.portal.newTicket", icon: "PlusCircle" },
  { href: "/portal/bookings", labelKey: "nav.portal.bookings", icon: "Calendar" },
  { href: "/portal/service-history", labelKey: "nav.portal.serviceHistory", icon: "ClipboardList" },
  { href: "/portal/documents", labelKey: "nav.portal.documents", icon: "FolderOpen" },
  { href: "/portal/settings", labelKey: "nav.portal.settings", icon: "Settings" },
];
