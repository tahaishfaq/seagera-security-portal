"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/**
 * @param {{ presetDays: number }} props
 */
export function AdminDashboardRangeDropdown({ presetDays }) {
  const router = useRouter();

  const value = String(presetDays) === "7" || String(presetDays) === "90" ? String(presetDays) : "30";

  const onChange = useCallback(
    (next) => {
      if (next === "30") {
        router.push("/admin/dashboard");
      } else {
        router.push(`/admin/dashboard?preset=${next}`);
      }
    },
    [router],
  );

  return (
    <div className="shrink-0 pt-0.5">
      <label className="sr-only" htmlFor="dashboard-preset">
        Reporting window
      </label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id="dashboard-preset" className="w-40 bg-card" size="sm" aria-label="Reporting window">
          <SelectValue placeholder="Window" />
        </SelectTrigger>
        <SelectContent align="end">
          <SelectItem value="7">Last 7 days</SelectItem>
          <SelectItem value="30">Last 30 days</SelectItem>
          <SelectItem value="90">Last 90 days</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
