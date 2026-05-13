/**
 * Whether `pathname` belongs to this nav href (exact or nested segment).
 * @param {string} pathname
 * @param {string} href
 */
function pathMatchesHref(pathname, href) {
  if (pathname === href) return true;
  if (href === "/") return pathname === "/";
  return pathname.startsWith(`${href}/`);
}

/**
 * Pick the most specific nav item for the current path (longest matching href wins).
 * Avoids highlighting both `/portal/tickets` and `/portal/tickets/new` on the new-ticket page.
 *
 * @param {string} pathname
 * @param {{ href: string }[]} nav
 * @returns {string | null} active href or null
 */
export function getActiveNavHref(pathname, nav) {
  const matches = nav.filter((item) => pathMatchesHref(pathname, item.href));
  if (matches.length === 0) return null;
  return matches.reduce((best, item) => (item.href.length > best.href.length ? item : best)).href;
}
