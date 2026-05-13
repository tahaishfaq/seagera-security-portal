"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatLeadStatus } from "@/lib/lead-display";
import { formatTicketStatus } from "@/lib/ticket-display";

/**
 * @param {{
 *   presetDays: number;
 *   chartSeries: { date: string; label: string; tickets: number; leads: number; serviceReports: number }[];
 *   ticketsBreakdown: { status: string; count: number }[];
 *   leadsBreakdown: { status: string; count: number }[];
 * }} props
 */
export function AdminDashboardCharts({ presetDays, chartSeries, ticketsBreakdown, leadsBreakdown }) {
  const ticketStatusData = ticketsBreakdown.map((r) => ({
    name: formatTicketStatus(r.status),
    count: r.count,
  }));
  const leadStatusData = leadsBreakdown.map((r) => ({
    name: formatLeadStatus(r.status),
    count: r.count,
  }));

  const axisTick = { fill: "var(--muted-foreground)", fontSize: 11 };
  const gridStroke = "var(--border)";
  const tooltipFrame = {
    borderRadius: 8,
    border: "1px solid var(--border)",
    background: "var(--popover)",
    color: "var(--popover-foreground)",
  };

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">Trends & mix</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Charts follow the same {presetDays}-day window as KPIs and breakdowns (cached aggregates).
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Tickets & leads per day</CardTitle>
            <CardDescription>New records created each day</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px] w-full pt-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="label" tick={axisTick} interval="preserveStartEnd" minTickGap={16} />
                <YAxis width={36} tick={axisTick} allowDecimals={false} />
                <Tooltip contentStyle={tooltipFrame} labelFormatter={(_, p) => (p?.[0]?.payload?.date ? String(p[0].payload.date) : "")} />
                <Legend wrapperStyle={{ fontSize: 12, color: "var(--muted-foreground)" }} />
                <Line type="monotone" dataKey="tickets" name="Tickets" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="leads" name="Leads" stroke="var(--chart-2)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Service reports per day</CardTitle>
            <CardDescription>Reports filed by day</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px] w-full pt-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="label" tick={axisTick} interval="preserveStartEnd" minTickGap={16} />
                <YAxis width={36} tick={axisTick} allowDecimals={false} />
                <Tooltip contentStyle={tooltipFrame} labelFormatter={(_, p) => (p?.[0]?.payload?.date ? String(p[0].payload.date) : "")} />
                <Bar dataKey="serviceReports" name="Reports" fill="var(--chart-3)" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Tickets by status</CardTitle>
            <CardDescription>Among tickets created in the window</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] w-full pt-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ticketStatusData} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                <XAxis type="number" tick={axisTick} allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={148} tick={axisTick} />
                <Tooltip contentStyle={tooltipFrame} />
                <Bar dataKey="count" name="Tickets" fill="var(--chart-1)" radius={[0, 4, 4, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Leads by status</CardTitle>
            <CardDescription>Among leads created in the window</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] w-full pt-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leadStatusData} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                <XAxis type="number" tick={axisTick} allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={148} tick={axisTick} />
                <Tooltip contentStyle={tooltipFrame} />
                <Bar dataKey="count" name="Leads" fill="var(--chart-4)" radius={[0, 4, 4, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
