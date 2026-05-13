"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { CalendarDays } from "lucide-react";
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
  const triggerLabel = value === "7" ? "Last 7 days" : value === "90" ? "Last 90 days" : "Last 30 days";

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
    <div className="shrink-0">
      <label className="sr-only" htmlFor="dashboard-preset">
        Reporting window
      </label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          id="dashboard-preset"
          className="!h-11 min-w-48 rounded-xl border-border/80 bg-card px-3.5 text-sm font-medium text-foreground shadow-sm hover:bg-muted/40"
          aria-label="Reporting window"
        >
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4.5 w-4.5 text-muted-foreground" />
            <SelectValue placeholder="Window">{triggerLabel}</SelectValue>
          </div>
        </SelectTrigger>
        <SelectContent align="end" className="rounded-xl border-border/80 bg-popover p-1 shadow-md">
          <SelectItem
            value="7"
            className="rounded-lg text-sm font-medium data-[state=checked]:bg-muted data-[state=checked]:text-foreground"
          >
            Last 7 days
          </SelectItem>
          <SelectItem
            value="30"
            className="rounded-lg text-sm font-medium data-[state=checked]:bg-muted data-[state=checked]:text-foreground"
          >
            Last 30 days
          </SelectItem>
          <SelectItem
            value="90"
            className="rounded-lg text-sm font-medium data-[state=checked]:bg-muted data-[state=checked]:text-foreground"
          >
            Last 90 days
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
