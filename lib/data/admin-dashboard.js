import { format } from "date-fns";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ROLES } from "@/constants/roles";
import {
  buildActivitySeries,
  endOfLocalDay,
  parseAdminDashboardPreset,
  startOfLocalDay,
} from "@/lib/admin-dashboard-range";

const TICKET_STATUS_ORDER = [
  "NEW",
  "OPEN",
  "WAITING_FOR_CUSTOMER",
  "ASSIGNED_TO_TECHNICIAN",
  "ESCALATED_TO_ADMIN",
  "RESOLVED",
  "CLOSED",
];

const LEAD_STATUS_ORDER = [
  "NEW",
  "CONTACTED",
  "INTERESTED",
  "MEETING_BOOKED",
  "OFFER_SENT",
  "WON",
  "LOST",
  "DO_NOT_CONTACT",
];

/**
 * @param {{ status: string; _count: { _all: number } }[]} rows
 * @param {string[]} order
 */
function ticketBreakdownFromGroupBy(rows, order) {
  const map = new Map(rows.map((r) => [r.status, r._count._all]));
  return order.map((status) => ({ status, count: map.get(status) ?? 0 }));
}

/**
 * @param {{ status: string; _count: { _all: number } }[]} rows
 * @param {string[]} order
 */
function leadBreakdownFromGroupBy(rows, order) {
  const map = new Map(rows.map((r) => [r.status, r._count._all]));
  return order.map((status) => ({ status, count: map.get(status) ?? 0 }));
}

/**
 * @param {number} current
 * @param {number} previous
 */
function percentChange(current, previous) {
  if (previous === 0) {
    if (current === 0) return 0;
    return 100;
  }
  return ((current - previous) / previous) * 100;
}

/**
 * @param {{ from: Date; to: Date; fromYmd: string; toYmd: string; presetDays: number }} range
 */
async function fetchAdminDashboardPageDataUncached(range) {
  const { from, to } = range;
  const createdInPeriod = { gte: from, lte: to };
  const previousTo = endOfLocalDay(new Date(from.getTime() - 24 * 60 * 60 * 1000));
  const previousFrom = startOfLocalDay(
    new Date(from.getTime() - range.presetDays * 24 * 60 * 60 * 1000)
  );
  const previousCreatedInPeriod = { gte: previousFrom, lte: previousTo };

  const [
    customersTotalAll,
    customersActive,
    leadsTotalAll,
    ticketsTotalAll,
    ticketsOpen,
    leadsOpen,
    ticketsEscalated,
    ticketsUrgentOpen,
    inboxUnread,
    staffCount,
    contractsAwaitingSignature,
    ticketsCreatedInPeriod,
    leadsCreatedInPeriod,
    customersCreatedInPeriod,
    documentsInPeriod,
    contractsCreatedInPeriod,
    contractsSignedInPeriod,
    serviceReportsInPeriod,
    bookingsVisitsInPeriod,
    inboxMessagesInPeriod,
    ticketDayRows,
    leadDayRows,
    reportDayRows,
    prevTicketsCreatedInPeriod,
    prevLeadsCreatedInPeriod,
    prevBookingsVisitsInPeriod,
    prevCustomersCreatedInPeriod,
  ] = await Promise.all([
    prisma.customer.count(),
    prisma.customer.count({ where: { status: "ACTIVE" } }),
    prisma.lead.count(),
    prisma.ticket.count(),
    prisma.ticket.count({
      where: { status: { notIn: ["CLOSED", "RESOLVED"] } },
    }),
    prisma.lead.count({
      where: { status: { notIn: ["WON", "LOST", "DO_NOT_CONTACT"] } },
    }),
    prisma.ticket.count({ where: { status: "ESCALATED_TO_ADMIN" } }),
    prisma.ticket.count({
      where: {
        priority: "URGENT",
        status: { notIn: ["CLOSED", "RESOLVED"] },
      },
    }),
    prisma.inboxMessage.count({ where: { status: "UNREAD" } }),
    prisma.user.count({
      where: { role: { in: [ROLES.ADMIN, ROLES.TECHNICIAN] } },
    }),
    prisma.contract.count({
      where: { status: { in: ["SENT", "VIEWED"] } },
    }),
    prisma.ticket.count({ where: { createdAt: createdInPeriod } }),
    prisma.lead.count({ where: { createdAt: createdInPeriod } }),
    prisma.customer.count({ where: { createdAt: createdInPeriod } }),
    prisma.document.count({ where: { createdAt: createdInPeriod } }),
    prisma.contract.count({ where: { createdAt: createdInPeriod } }),
    prisma.contract.count({
      where: {
        status: "SIGNED",
        updatedAt: createdInPeriod,
      },
    }),
    prisma.serviceReport.count({ where: { createdAt: createdInPeriod } }),
    prisma.booking.count({
      where: {
        status: { in: ["SCHEDULED", "CONFIRMED"] },
        date: { gte: from, lte: to },
      },
    }),
    prisma.inboxMessage.count({
      where: { receivedAt: createdInPeriod },
    }),
    prisma.$queryRaw`
      SELECT CAST("createdAt" AS DATE) AS d, COUNT(*)::int AS c
      FROM "Ticket"
      WHERE "createdAt" >= ${from} AND "createdAt" <= ${to}
      GROUP BY CAST("createdAt" AS DATE)
      ORDER BY d ASC
    `,
    prisma.$queryRaw`
      SELECT CAST("createdAt" AS DATE) AS d, COUNT(*)::int AS c
      FROM "Lead"
      WHERE "createdAt" >= ${from} AND "createdAt" <= ${to}
      GROUP BY CAST("createdAt" AS DATE)
      ORDER BY d ASC
    `,
    prisma.$queryRaw`
      SELECT CAST("createdAt" AS DATE) AS d, COUNT(*)::int AS c
      FROM "ServiceReport"
      WHERE "createdAt" >= ${from} AND "createdAt" <= ${to}
      GROUP BY CAST("createdAt" AS DATE)
      ORDER BY d ASC
    `,
    prisma.ticket.count({ where: { createdAt: previousCreatedInPeriod } }),
    prisma.lead.count({ where: { createdAt: previousCreatedInPeriod } }),
    prisma.booking.count({
      where: {
        status: { in: ["SCHEDULED", "CONFIRMED"] },
        date: { gte: previousFrom, lte: previousTo },
      },
    }),
    prisma.customer.count({ where: { createdAt: previousCreatedInPeriod } }),
  ]);

  const chartSeries = buildActivitySeries(from, to, ticketDayRows, leadDayRows, reportDayRows);

  const [ticketGroupRows, leadGroupRows, recentActivity] = await Promise.all([
    prisma.ticket.groupBy({
      by: ["status"],
      where: { createdAt: createdInPeriod },
      _count: { _all: true },
    }),
    prisma.lead.groupBy({
      by: ["status"],
      where: { createdAt: createdInPeriod },
      _count: { _all: true },
    }),
    prisma.communicationTimeline.findMany({
      where: { createdAt: createdInPeriod },
      take: 20,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        type: true,
        title: true,
        description: true,
        createdAt: true,
        customerId: true,
        leadId: true,
        ticketId: true,
        customer: { select: { id: true, companyName: true } },
        lead: { select: { id: true, companyName: true } },
        ticket: { select: { id: true, ticketNumber: true, subject: true } },
      },
    }),
  ]);

  const ticketsBreakdown = ticketBreakdownFromGroupBy(ticketGroupRows, TICKET_STATUS_ORDER);
  const leadsBreakdown = leadBreakdownFromGroupBy(leadGroupRows, LEAD_STATUS_ORDER);

  const rangeMeta = {
    presetDays: range.presetDays,
    fromYmd: range.fromYmd,
    toYmd: range.toYmd,
    label: range.label,
    comparisonLabel:
      range.presetDays === 7
        ? "last week"
        : range.presetDays === 30
          ? "last month"
          : "last 3 months",
  };

  return {
    range: rangeMeta,
    stats: {
      customersTotalAll,
      customersActive,
      leadsTotalAll,
      ticketsTotalAll,
      ticketsOpen,
      leadsOpen,
      ticketsEscalated,
      ticketsUrgentOpen,
      inboxUnread,
      staffCount,
      contractsAwaitingSignature,
      ticketsCreatedInPeriod,
      leadsCreatedInPeriod,
      customersCreatedInPeriod,
      documentsInPeriod,
      contractsCreatedInPeriod,
      contractsSignedInPeriod,
      serviceReportsInPeriod,
      bookingsVisitsInPeriod,
      inboxMessagesInPeriod,
    },
    periodComparison: {
      openTicketsPct: percentChange(ticketsCreatedInPeriod, prevTicketsCreatedInPeriod),
      totalLeadsPct: percentChange(leadsCreatedInPeriod, prevLeadsCreatedInPeriod),
      scheduledVisitsPct: percentChange(bookingsVisitsInPeriod, prevBookingsVisitsInPeriod),
      activeCustomersPct: percentChange(customersCreatedInPeriod, prevCustomersCreatedInPeriod),
    },
    chartSeries,
    ticketsBreakdown,
    leadsBreakdown,
    recentActivity,
  };
}

/**
 * Cached dashboard aggregates (~60s per preset window). Pass range from `parseAdminDashboardPreset(searchParams)`.
 * @param {{ from: Date; to: Date; fromYmd: string; toYmd: string; presetDays: number; label: string }} range
 */
export async function getAdminDashboardPageData(range) {
  const r = range ?? parseAdminDashboardPreset(undefined);
  const cacheKey = `${r.presetDays}_${r.fromYmd}_${r.toYmd}`;
  const run = unstable_cache(
    () => fetchAdminDashboardPageDataUncached(r),
    ["admin-dashboard-v3", cacheKey],
    { revalidate: 60, tags: ["admin-dashboard"] },
  );
  return run();
}

export async function getAdminDashboardStats() {
  const { stats } = await getAdminDashboardPageData(parseAdminDashboardPreset(undefined));
  return stats;
}
