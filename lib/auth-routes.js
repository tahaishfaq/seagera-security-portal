import { ROLES } from "@/constants/roles";

/** @param {string} role */
export function defaultDashboardPathForRole(role) {
  switch (role) {
    case ROLES.ADMIN:
      return "/admin/dashboard";
    case ROLES.TECHNICIAN:
      return "/technician/dashboard";
    case ROLES.CUSTOMER:
      return "/portal/dashboard";
    default:
      return "/";
  }
}
