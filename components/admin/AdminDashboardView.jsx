import Link from "next/link";
import { format } from "date-fns";
import { AlertTriangle, ArrowRight, Eye, FileStack, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { AdminDashboardCharts } from "@/components/admin/AdminDashboardCharts";
import { cn } from "@/lib/utils";

/**
 * @param {{ type: string }} props
 */
function TimelineTypeBadge({ type }) {
  const short =
    {
      EMAIL_RECEIVED: "Email",
      EMAIL_SENT: "Email",
      TICKET_CREATED: "Ticket",
      TICKET_REPLIED: "Ticket",
      BOOKING_CREATED: "Booking",
      SERVICE_REPORT_CREATED: "Report",
      DOCUMENT_UPLOADED: "Document",
      CONTRACT_SENT: "Contract",
      CONTRACT_SIGNED: "Contract",
      NOTE_ADDED: "Note",
    }[type] ?? type.replace(/_/g, " ");
  return (
    <Badge variant="outline" className="shrink-0 text-[0.65rem] font-normal">
      {short}
    </Badge>
  );
}

/**
 * @param {{
 *   row: {
 *     id: string;
 *     ticketId: string | null;
 *     customerId: string | null;
 *     leadId: string | null;
 *   };
 *   children: import("react").ReactNode;
 * }} props
 */
function TimelineRowLink({ row, children }) {
  if (row.ticketId) {
    return (
      <Link href={`/admin/tickets/${row.ticketId}`} className="group block rounded-lg p-3 transition-colors hover:bg-muted/80">
        {children}
      </Link>
    );
  }
  if (row.customerId) {
    return (
      <Link href={`/admin/customers/${row.customerId}`} className="group block rounded-lg p-3 transition-colors hover:bg-muted/80">
        {children}
      </Link>
    );
  }
  if (row.leadId) {
    return (
      <Link href={`/admin/leads/${row.leadId}`} className="group block rounded-lg p-3 transition-colors hover:bg-muted/80">
        {children}
      </Link>
    );
  }
  return <div className="rounded-lg p-3">{children}</div>;
}

/**
 * @param {{
 *   data: {
 *     range: {
 *       presetDays: number;
 *       fromYmd: string;
 *       toYmd: string;
 *       label: string;
 *       comparisonLabel: string;
 *     };
 *     stats: Record<string, number>;
 *     periodComparison: {
 *       openTicketsPct: number;
 *       totalLeadsPct: number;
 *       scheduledVisitsPct: number;
 *       activeCustomersPct: number;
 *     };
 *     chartSeries: { date: string; label: string; tickets: number; leads: number; serviceReports: number }[];
 *     ticketsBreakdown: { status: string; count: number }[];
 *     leadsBreakdown: { status: string; count: number }[];
 *     recentActivity: {
 *       id: string;
 *       type: string;
 *       title: string;
 *       description: string | null;
 *       createdAt: Date;
 *       customerId: string | null;
 *       leadId: string | null;
 *       ticketId: string | null;
 *       customer: { id: string; companyName: string } | null;
 *       lead: { id: string; companyName: string } | null;
 *       ticket: { id: string; ticketNumber: string; subject: string } | null;
 *     }[];
 *   };
 * }} props
 */
export function AdminDashboardView({ data }) {
  const { range, stats, periodComparison, chartSeries, ticketsBreakdown, leadsBreakdown, recentActivity } = data;

  const hasAlerts =
    stats.ticketsEscalated > 0 || stats.ticketsUrgentOpen > 0 || stats.inboxUnread > 0 || stats.contractsAwaitingSignature > 0;

  const kpiCards = [
    {
      title: "Open Tickets",
      value: stats.ticketsOpen,
      help: "Currently open tickets across all priorities.",
      periodValue: periodComparison.openTicketsPct,
      href: "/admin/tickets",
    },
    {
      title: "Total Leads",
      value: stats.leadsOpen,
      help: "Leads still in pipeline (not won/lost/do-not-contact).",
      periodValue: periodComparison.totalLeadsPct,
      href: "/admin/leads",
    },
    {
      title: "Scheduled Visits",
      value: stats.bookingsVisitsInPeriod,
      help: "Scheduled or confirmed visits in the selected period.",
      periodValue: periodComparison.scheduledVisitsPct,
      href: "/admin/bookings",
    },
    {
      title: "Active Customers",
      value: stats.customersActive,
      help: "Customers currently marked ACTIVE.",
      periodValue: periodComparison.activeCustomersPct,
      href: "/admin/customers",
    },
  ];

  /**
   * @param {number} value
   */
  const formatPct = (value) => {
    const sign = value > 0 ? "+" : "";
    return `${sign}${value.toFixed(1)}%`;
  };

  return (
    <div className="space-y-10">
      <section>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map((k) => {
            const positive = k.periodValue >= 0;
            const chipClass = positive
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : "bg-rose-500/10 text-rose-600 dark:text-rose-400";
            return (
              <Link key={k.href} href={k.href} className="block transition-opacity hover:opacity-95">
                <Card className="h-full overflow-hidden rounded-2xl border-border/80 bg-card shadow-sm transition-shadow hover:shadow-md">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardDescription className="text-[13px] font-medium text-foreground/95">{k.title}</CardDescription>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground hover:bg-muted/70">
                            <Eye className="h-4 w-4 shrink-0" aria-hidden />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent sideOffset={8}>
                          <p>{k.help}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </CardHeader>
                  <CardContent className="flex items-end justify-between gap-2">
                    <p className="text-[3rem] font-semibold tabular-nums tracking-tight text-foreground">{k.value}</p>
                    <div className="flex items-center gap-2">
                      <span className={cn("rounded-xl px-3 py-1.5 text-sm font-medium", chipClass)}>
                        {formatPct(k.periodValue)}
                      </span>
                      <span className="text-sm text-muted-foreground">vs {range.comparisonLabel}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      <AdminDashboardCharts
        presetDays={range.presetDays}
        chartSeries={chartSeries}
        ticketsBreakdown={ticketsBreakdown}
        leadsBreakdown={leadsBreakdown}
      />

      {hasAlerts ? (
        <section>
          <Card className="border-amber-500/40 bg-amber-500/5 shadow-sm dark:border-amber-500/30 dark:bg-amber-500/10">
            <CardHeader className="flex flex-row flex-wrap items-center gap-2 space-y-0 pb-2">
              <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden />
              <CardTitle className="text-base">Needs attention</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2 text-sm">
              {stats.ticketsEscalated > 0 ? (
                <Button variant="outline" size="sm" asChild className="border-destructive/40 text-destructive">
                  <Link href="/admin/tickets">
                    {stats.ticketsEscalated} escalated ticket{stats.ticketsEscalated === 1 ? "" : "s"}
                  </Link>
                </Button>
              ) : null}
              {stats.ticketsUrgentOpen > 0 ? (
                <Button variant="outline" size="sm" asChild className="gap-1">
                  <Link href="/admin/tickets">
                    <Zap className="h-3.5 w-3.5" aria-hidden />
                    {stats.ticketsUrgentOpen} urgent open
                  </Link>
                </Button>
              ) : null}
              {stats.inboxUnread > 0 ? (
                <Button variant="outline" size="sm" asChild>
                  <Link href="/admin/inbox">{stats.inboxUnread} unread inbox</Link>
                </Button>
              ) : null}
              {stats.contractsAwaitingSignature > 0 ? (
                <Button variant="outline" size="sm" asChild>
                  <Link href="/admin/contracts">{stats.contractsAwaitingSignature} contracts awaiting signature</Link>
                </Button>
              ) : null}
            </CardContent>
          </Card>
        </section>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3" />
        <div className="lg:col-span-2">
          <Card className="h-full border-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div>
                <CardTitle className="text-base">Recent activity</CardTitle>
                <CardDescription>Timeline events in the reporting window</CardDescription>
              </div>
              <FileStack className="h-4 w-4 text-muted-foreground" aria-hidden />
            </CardHeader>
            <CardContent className="px-2">
              {recentActivity.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-muted-foreground">No timeline entries yet.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {recentActivity.map((row) => (
                    <li key={row.id}>
                      <TimelineRowLink row={row}>
                        <div className="flex items-start gap-2">
                          <TimelineTypeBadge type={row.type} />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-foreground group-hover:underline">{row.title}</p>
                            <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                              {format(new Date(row.createdAt), "yyyy-MM-dd HH:mm")}
                              {row.ticket?.ticketNumber ? ` · ${row.ticket.ticketNumber}` : ""}
                            </p>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                        </div>
                      </TimelineRowLink>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
