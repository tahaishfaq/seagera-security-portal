/**
 * Leadora-style top bar copy: greeting line + long-form date + translated role label.
 *
 * @param {(key: string) => string} t
 * @param {{ name?: string | null; email?: string | null; role?: string } | null | undefined} user
 * @param {string} locale normalized `en` | `sv`
 */
export function buildShellTopbarCopy(t, user, locale) {
  const raw = user?.name?.trim() || "";
  const first = raw ? raw.split(/\s+/)[0] : (user?.email?.split("@")[0] ?? "");
  const greetingPrimary = first
    ? t("shell.welcomeBackWithName").replace("{name}", first)
    : t("shell.welcomeBack");
  const dateLocale = locale === "sv" ? "sv-SE" : "en-GB";
  const greetingSecondary = new Intl.DateTimeFormat(dateLocale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
  const role = user?.role?.toLowerCase();
  const roleKey = role ? `shell.role.${role}` : "";
  const userRoleLabel = roleKey ? t(roleKey) : "";
  return { greetingPrimary, greetingSecondary, userRoleLabel };
}
