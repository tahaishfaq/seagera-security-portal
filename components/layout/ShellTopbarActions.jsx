"use client";

import { Bell1Outlined, ExitOutlined, Gear1Outlined } from "@lineiconshq/free-icons";
import { AppLineicon } from "@/components/icons/AppLineicon";
import { GlobalLanguageSwitcher } from "@/components/common/GlobalLanguageSwitcher";
import { formatDistanceToNow } from "date-fns";
import { ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { getUserInitials, settingsPathForShell } from "@/lib/user-display";
import { useNotificationStore } from "@/store/notification-store";
import { cn } from "@/lib/utils";

function formatNotifTime(iso) {
  try {
    return formatDistanceToNow(new Date(iso), { addSuffix: true });
  } catch {
    return "";
  }
}

/**
 * @param {{ userRoleLabel?: string }} props
 */
export function ShellTopbarActions({ userRoleLabel = "" }) {
  const pathname = usePathname() ?? "";
  const { data: session, status } = useSession();
  const notifications = useNotificationStore((s) => s.notifications);
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllRead = useNotificationStore((s) => s.markAllRead);

  if (status === "loading") {
    return (
      <div className="flex items-center gap-2">
        <div className="h-9 w-9 animate-pulse rounded-full bg-muted" />
        <div className="h-9 w-9 animate-pulse rounded-full bg-muted" />
        <div className="h-9 w-9 animate-pulse rounded-full bg-muted" />
      </div>
    );
  }

  if (!session?.user) return null;

  const user = session.user;
  const initials = getUserInitials(user.name, user.email);
  const settingsHref = settingsPathForShell(pathname);

  return (
    <div className="flex items-center gap-1 sm:gap-1.5">
      <GlobalLanguageSwitcher
        locale={user.locale ?? "en"}
        mode="session"
        className="hidden sm:flex"
      />

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-10 w-10 shrink-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label="Search"
      >
        <Search className="h-5 w-5" strokeWidth={2.1} />
      </Button>

      <Popover>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="relative h-10 w-10 shrink-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Notifications"
          >
            <AppLineicon icon={Bell1Outlined} size={22} />
            {unreadCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-white tabular-nums">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            ) : null}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-[min(100vw-2rem,22rem)] p-0">
          <div className="flex items-center justify-between border-b border-border px-3 py-2">
            <span className="text-sm font-semibold">Notifications</span>
            {unreadCount > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 text-xs"
                onClick={() => markAllRead()}
              >
                Mark all read
              </Button>
            ) : null}
          </div>
          <div className="max-h-[min(24rem,60vh)] overflow-y-auto p-1">
            {notifications.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                No notifications yet.
              </p>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className={cn(
                    "flex w-full flex-col gap-0.5 rounded-md px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted",
                    !n.readAt && "bg-muted/50",
                  )}
                  onClick={() => markAsRead(n.id)}
                >
                  <span className="font-medium text-foreground">{n.title}</span>
                  <span className="line-clamp-2 text-xs text-muted-foreground">
                    {n.body}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {formatNotifTime(n.createdAt)}
                  </span>
                </button>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            className="h-auto max-w-[14rem] gap-2 rounded-full py-1.5 pl-1 pr-2 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Account menu"
          >
            <Avatar className="size-8 shrink-0 border border-border bg-card">
              <AvatarFallback className="bg-primary text-xs font-medium text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="hidden min-w-0 flex-col items-start text-left sm:flex">
              <span className="truncate text-sm font-medium text-foreground">
                {user.name ?? "User"}
              </span>
              {userRoleLabel ? (
                <span className="truncate text-xs text-muted-foreground">{userRoleLabel}</span>
              ) : null}
            </div>
            <ChevronDown className="hidden h-4 w-4 shrink-0 opacity-70 sm:block" aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-0.5">
              <p className="truncate text-sm font-medium">{user.name ?? "User"}</p>
              {user.email ? (
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              ) : null}
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link
              href={settingsHref}
              className="flex cursor-pointer items-center gap-2"
            >
              <AppLineicon icon={Gear1Outlined} size={16} />
              Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <button
              type="button"
              className={cn(
                "relative flex w-full cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none",
                "text-destructive focus:bg-destructive/10 focus:text-destructive",
              )}
              onClick={() => {
                void signOut({ redirect: true, callbackUrl: "/" });
              }}
            >
              <AppLineicon icon={ExitOutlined} size={16} />
              Log out
            </button>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
