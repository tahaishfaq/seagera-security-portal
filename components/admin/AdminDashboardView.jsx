import Link from "next/link";
import { format } from "date-fns";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  ClipboardList,
  FileSignature,
  FileStack,
  FolderOpen,
  Inbox,
  Lightbulb,
  Target,
  Ticket,
  Users,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AdminDashboardCharts } from "@/components/admin/AdminDashboardCharts";
import { formatLeadStatus } from "@/lib/lead-display";
import { formatTicketStatus } from "@/lib/ticket-display";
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
 * @param {{ label: string; count: number; max: number; barClass?: string }} props
 */
function DistributionRow({ label, count, max, barClass = "bg-primary" }) {
  const pct = max > 0 ? Math.round((count / max) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="min-w-0 truncate text-muted-foreground">{label}</span>
        <span className="shrink-0 tabular-nums font-medium text-foreground">{count}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full transition-all", barClass)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/**
 * @param {{
 *   data: {
 *     range: { presetDays: number; fromYmd: string; toYmd: string; label: string };
 *     stats: Record<string, number>;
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
  const { range, stats, chartSeries, ticketsBreakdown, leadsBreakdown, recentActivity } = data;
  const maxTicket = Math.max(1, ...ticketsBreakdown.map((r) => r.count));
  const maxLead = Math.max(1, ...leadsBreakdown.map((r) => r.count));

  const hasAlerts =
    stats.ticketsEscalated > 0 || stats.ticketsUrgentOpen > 0 || stats.inboxUnread > 0 || stats.contractsAwaitingSignature > 0;

  const kpiCards = [
    {
      title: "Open tickets",
      value: stats.ticketsOpen,
      hint: `${stats.ticketsTotalAll} in database · ${stats.ticketsCreatedInPeriod} created in window`,
      href: "/admin/tickets",
      icon: Ticket,
      accent: "text-sky-600 dark:text-sky-400",
    },
    {
      title: "Pipeline leads",
      value: stats.leadsOpen,
      hint: `${stats.leadsTotalAll} in database · ${stats.leadsCreatedInPeriod} created in window`,
      href: "/admin/leads",
      icon: Target,
      accent: "text-violet-600 dark:text-violet-400",
    },
    {
      title: "Bookings (visits in window)",
      value: stats.bookingsVisitsInPeriod,
      hint: "Scheduled or confirmed visits with on-site date in window",
      href: "/admin/bookings",
      icon: Calendar,
      accent: "text-emerald-600 dark:text-emerald-400",
    },
    {
      title: "Active customers",
      value: stats.customersActive,
      hint: `${stats.customersCreatedInPeriod} new orgs in window · ${stats.customersTotalAll} total orgs`,
      href: "/admin/customers",
      icon: Users,
      accent: "text-amber-600 dark:text-amber-400",
    },
  ];

  const moduleTiles = [
    {
      title: "Service reports",
      value: stats.serviceReportsInPeriod,
      description: "Created in reporting window",
      href: "/admin/service-reports",
      icon: ClipboardList,
    },
    {
      title: "Documents",
      value: stats.documentsInPeriod,
      description: "Uploaded in reporting window",
      href: "/admin/documents",
      icon: FolderOpen,
    },
    {
      title: "Contracts",
      value: stats.contractsCreatedInPeriod,
      description: `${stats.contractsAwaitingSignature} awaiting signature (all) · ${stats.contractsSignedInPeriod} signed in window`,
      href: "/admin/contracts",
      icon: FileSignature,
    },
    {
      title: "Inbox",
      value: stats.inboxUnread,
      description:
        stats.inboxUnread > 0
          ? `Unread now · ${stats.inboxMessagesInPeriod} messages received in window`
          : `${stats.inboxMessagesInPeriod} messages received in window`,
      href: "/admin/inbox",
      icon: Inbox,
    },
    {
      title: "Staff (admin + tech)",
      value: stats.staffCount,
      description: "Users who can operate tickets & bookings",
      href: "/admin/settings",
      icon: Users,
    },
  ];

  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-muted-foreground">Key performance</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map((k) => {
            const Icon = k.icon;
            return (
              <Link key={k.href} href={k.href} className="block transition-opacity hover:opacity-95">
                <Card className="h-full overflow-hidden border-border shadow-sm transition-shadow hover:shadow-md">
                  <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                    <CardDescription>{k.title}</CardDescription>
                    <Icon className={cn("h-5 w-5 shrink-0", k.accent)} aria-hidden />
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-semibold tabular-nums tracking-tight text-foreground">{k.value}</p>
                    <p className="mt-2 text-xs text-muted-foreground">{k.hint}</p>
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
        <div className="space-y-6 lg:col-span-3">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Tickets by status</CardTitle>
                <CardDescription>Among tickets created in the reporting window</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {ticketsBreakdown.map((row) => (
                  <DistributionRow
                    key={row.status}
                    label={formatTicketStatus(row.status)}
                    count={row.count}
                    max={maxTicket}
                    barClass={row.status === "ESCALATED_TO_ADMIN" ? "bg-destructive" : "bg-primary"}
                  />
                ))}
              </CardContent>
            </Card>
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Leads by status</CardTitle>
                <CardDescription>Among leads created in the reporting window</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {leadsBreakdown.map((row) => (
                  <DistributionRow
                    key={row.status}
                    label={formatLeadStatus(row.status)}
                    count={row.count}
                    max={maxLead}
                    barClass={
                      row.status === "WON"
                        ? "bg-emerald-600"
                        : row.status === "LOST" || row.status === "DO_NOT_CONTACT"
                          ? "bg-muted-foreground/50"
                          : "bg-violet-600"
                    }
                  />
                ))}
              </CardContent>
            </Card>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-muted-foreground">Workspace modules</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {moduleTiles.map((tile) => {
                const Icon = tile.icon;
                return (
                  <Link key={tile.href} href={tile.href} className="block transition-opacity hover:opacity-95">
                    <Card className="h-full border-border shadow-sm transition-shadow hover:shadow-md">
                      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                        <CardDescription>{tile.title}</CardDescription>
                        <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                      </CardHeader>
                      <CardContent>
                        <p className="text-2xl font-semibold tabular-nums text-foreground">{tile.value}</p>
                        <p className="mt-2 text-sm text-muted-foreground">{tile.description}</p>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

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

      <section>
        <Card className="border-border shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-500" aria-hidden />
              <CardTitle className="text-base">Suggested dashboard additions</CardTitle>
            </div>
            <CardDescription>
              Useful next widgets when you extend analytics — each maps to product data you already model or can add
              incrementally.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-foreground">Operations & SLA</p>
              <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-muted-foreground">
                <li>First-response and resolution time per ticket priority (needs reply timestamps).</li>
                <li>Technician workload: open assigned tickets + bookings this week.</li>
                <li>Overdue bookings / missed service windows (rules on Booking dates).</li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Revenue & CRM</p>
              <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-muted-foreground">
                <li>Lead conversion rate and average days in stage (won/lost from Lead status history).</li>
                <li>Contract funnel: draft → sent → signed with aging buckets.</li>
                <li>Customer health: active vs suspended, next service due in 30 days.</li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Communications</p>
              <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-muted-foreground">
                <li>Inbox triage queue with mailbox filters and quick “create ticket” actions.</li>
                <li>Volume chart: tickets created vs closed by week (simple bar from aggregates).</li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Compliance & audit</p>
              <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-muted-foreground">
                <li>Recent audit log / admin actions (if you surface AuditLog to UI).</li>
                <li>Document expirations or contract renewals when you add those fields.</li>
              </ul>
            </div>
            <Separator className="md:col-span-2" />
            <p className="text-xs text-muted-foreground md:col-span-2">
              <span className="font-medium text-foreground">Charts:</span> this page uses{" "}
              <a href="https://recharts.org" className="text-primary underline-offset-4 hover:underline">
                Recharts
              </a>{" "}
              for time series and status bars; keep chart config in a dedicated client module so you can swap the
              implementation later without touching data loaders.
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
