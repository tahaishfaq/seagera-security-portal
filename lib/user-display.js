/**
 * Two-letter initials for avatar fallback.
 * @param {string | null | undefined} name
 * @param {string | null | undefined} email
 */
export function getUserInitials(name, email) {
  const n = typeof name === "string" ? name.trim() : "";
  if (n) {
    const parts = n.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      const a = parts[0][0];
      const b = parts[parts.length - 1][0];
      if (a && b) return `${a}${b}`.toUpperCase();
    }
    if (parts[0]?.length >= 2) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    if (parts[0]?.length === 1) {
      return parts[0].toUpperCase();
    }
  }
  const local = typeof email === "string" ? email.split("@")[0]?.trim() : "";
  if (local && local.length >= 2) return local.slice(0, 2).toUpperCase();
  if (local && local.length === 1) return local.toUpperCase();
  return "?";
}

/**
 * @param {string} pathname
 */
export function settingsPathForShell(pathname) {
  if (pathname.startsWith("/admin")) return "/admin/settings";
  if (pathname.startsWith("/technician")) return "/technician/settings";
  if (pathname.startsWith("/portal")) return "/portal/settings";
  return "/login";
}
