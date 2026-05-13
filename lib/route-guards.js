import { ROLES } from "@/constants/roles";
import { defaultDashboardPathForRole } from "@/lib/auth-routes";

/** Paths that never require a session (prefix or exact). */
const PUBLIC_PREFIXES = [
  "/_next",
  "/api/auth",
];

const PUBLIC_EXACT = new Set([
  "/",
  "/login",
  "/forgot-password",
]);

/**
 * @param {string} pathname
 */
export function isPublicPath(pathname) {
  if (PUBLIC_EXACT.has(pathname)) return true;
  for (const p of PUBLIC_PREFIXES) {
    if (pathname === p || pathname.startsWith(`${p}/`)) return true;
  }
  return false;
}

/**
 * Role required to browse this pathname (app shell), or null if not role-gated.
 * @param {string} pathname
 */
export function requiredRoleForPath(pathname) {
  if (pathname.startsWith("/admin")) return ROLES.ADMIN;
  if (pathname.startsWith("/technician")) return ROLES.TECHNICIAN;
  if (pathname.startsWith("/portal")) return ROLES.CUSTOMER;
  return null;
}

/**
 * Auth-only marketing/auth pages: logged-in users are sent to their dashboard.
 * @param {string} pathname
 */
export function isAuthEntryPath(pathname) {
  return pathname === "/login";
}

/**
 * @param {string} pathname
 */
export function isHomePath(pathname) {
  return pathname === "/";
}

/**
 * @param {string | undefined} role
 * @param {string} pathname
 */
export function roleMatchesPathSection(role, pathname) {
  const required = requiredRoleForPath(pathname);
  if (!required) return true;
  return role === required;
}

/**
 * @param {string | undefined} role
 * @param {string} origin  e.g. https://localhost:3000
 */
export function redirectToDashboard(role, origin) {
  const target = defaultDashboardPathForRole(role ?? "");
  return new URL(target, origin);
}

/**
 * @param {string} origin
 * @param {string} pathname
 * @param {string} search
 */
export function redirectToLogin(origin, pathname, search) {
  const url = new URL("/login", origin);
  const safePath =
    pathname.startsWith("/") &&
    !pathname.startsWith("//") &&
    !pathname.includes("://")
      ? pathname
      : "/";
  const callback = `${safePath}${search ?? ""}`;
  if (callback && callback !== "/login") {
    url.searchParams.set("callbackUrl", callback);
  }
  return url;
}
