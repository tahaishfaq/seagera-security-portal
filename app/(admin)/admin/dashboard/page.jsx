import { auth } from "@/lib/auth";
import { AdminDashboardRangeDropdown } from "@/components/admin/AdminDashboardRangeDropdown";
import { AdminDashboardView } from "@/components/admin/AdminDashboardView";
import moment from "moment";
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
  const firstName = session?.user?.name?.trim()?.split(/\s+/)[0] ?? "there";
  const todayLabel = moment().format("dddd, D MMMM YYYY");

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold tracking-tight text-foreground">Welcome, {firstName}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{todayLabel}</p>
        </div>
        <div className="shrink-0">
          <AdminDashboardRangeDropdown presetDays={range.presetDays} />
        </div>
      </div>
      <AdminDashboardView data={dashboardData} />
    </div>
  );
}
