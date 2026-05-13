import { auth } from "@/lib/auth";
import { AdminDashboardRangeDropdown } from "@/components/admin/AdminDashboardRangeDropdown";
import { AdminDashboardView } from "@/components/admin/AdminDashboardView";
import { ROLES } from "@/constants/roles";
import { parseAdminDashboardPreset } from "@/lib/admin-dashboard-range";
import { getAdminDashboardPageData } from "@/lib/data/admin-dashboard";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Admin dashboard | Seagera Security",
};

/**
 * @param {{ searchParams?: Promise<Record<string, string | string[] | undefined>> }} props
 */
export default async function Page(props) {
  const session = await auth();
  if (session?.user?.role !== ROLES.ADMIN) {
    redirect("/login");
  }

  const searchParams = await props.searchParams;
  const range = parseAdminDashboardPreset(searchParams);
  const dashboardData = await getAdminDashboardPageData(range);

  return (
    <div className="p-6">
      <div className="mb-8 flex flex-col gap-3 border-b border-border pb-8 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0 max-w-3xl">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Dashboard</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Live workload plus activity for the reporting window. Pick{" "}
            <span className="font-medium text-foreground">7, 30, or 90 days</span> — data is cached briefly per window (
            <code className="rounded bg-muted px-1 text-xs">unstable_cache</code>
            ).
          </p>
        </div>
        <div className="shrink-0 self-end sm:self-start sm:pt-0.5">
          <AdminDashboardRangeDropdown presetDays={range.presetDays} />
        </div>
      </div>
      <AdminDashboardView data={dashboardData} />
    </div>
  );
}
