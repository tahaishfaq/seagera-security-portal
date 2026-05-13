import { format, parseISO, subDays } from "date-fns";

/** @type {readonly [7, 30, 90]} */
export const DASHBOARD_PRESET_DAYS = [7, 30, 90];

/**
 * @param {string | string[] | undefined} raw
 */
function firstParam(raw) {
  if (typeof raw === "string") return raw;
  if (Array.isArray(raw) && raw[0]) return raw[0];
  return undefined;
}

/** @param {Date} d */
export function startOfLocalDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

/** @param {Date} d */
export function endOfLocalDay(d) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

/**
 * Dashboard window from `?preset=7|30|90` (default 30). Inclusive local days ending today.
 * @param {Record<string, string | string[] | undefined> | undefined} searchParams
 */
export function parseAdminDashboardPreset(searchParams) {
  const raw = firstParam(searchParams?.preset);
  let presetDays = 30;
  if (raw === "7") presetDays = 7;
  else if (raw === "90") presetDays = 90;
  else if (raw === "30") presetDays = 30;

  const now = new Date();
  const to = endOfLocalDay(now);
  const from = startOfLocalDay(subDays(now, presetDays - 1));

  return {
    presetDays,
    from,
    to,
    fromYmd: format(from, "yyyy-MM-dd"),
    toYmd: format(to, "yyyy-MM-dd"),
    label: `Last ${presetDays} days`,
  };
}

/**
 * @param {Date} from
 * @param {Date} to
 */
export function eachCalendarDayYmd(from, to) {
  const out = [];
  const cur = startOfLocalDay(new Date(from));
  const end = startOfLocalDay(new Date(to));
  while (cur.getTime() <= end.getTime()) {
    out.push(format(cur, "yyyy-MM-dd"));
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}

/**
 * @param {unknown} d
 */
function dayKey(d) {
  if (d instanceof Date) return format(d, "yyyy-MM-dd");
  if (typeof d === "string") return d.slice(0, 10);
  return format(new Date(String(d)), "yyyy-MM-dd");
}

/**
 * @param {Date} from
 * @param {Date} to
 * @param {{ d: unknown; c: unknown }[]} ticketRows
 * @param {{ d: unknown; c: unknown }[]} leadRows
 * @param {{ d: unknown; c: unknown }[]} reportRows
 */
export function buildActivitySeries(from, to, ticketRows, leadRows, reportRows) {
  const mapT = new Map(ticketRows.map((r) => [dayKey(r.d), Number(r.c)]));
  const mapL = new Map(leadRows.map((r) => [dayKey(r.d), Number(r.c)]));
  const mapR = new Map(reportRows.map((r) => [dayKey(r.d), Number(r.c)]));

  return eachCalendarDayYmd(from, to).map((date) => ({
    date,
    label: format(parseISO(date), "MMM d"),
    tickets: mapT.get(date) ?? 0,
    leads: mapL.get(date) ?? 0,
    serviceReports: mapR.get(date) ?? 0,
  }));
}
