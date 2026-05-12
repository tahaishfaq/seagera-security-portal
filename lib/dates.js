import { format, formatISO } from "date-fns";
import { sv } from "date-fns/locale";

/** @param {Date | string | number} value @param {string} [pattern] */
export function formatDate(value, pattern = "yyyy-MM-dd") {
  const d = value instanceof Date ? value : new Date(value);
  return format(d, pattern);
}

/** @param {Date | string | number} value */
export function formatDateTimeSv(value) {
  const d = value instanceof Date ? value : new Date(value);
  return format(d, "Pp", { locale: sv });
}

/** @param {Date | string | number} value */
export function toIso(value) {
  const d = value instanceof Date ? value : new Date(value);
  return formatISO(d);
}
