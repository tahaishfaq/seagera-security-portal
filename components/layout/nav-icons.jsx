"use client";

import {
  CalendarDaysOutlined,
  ClipboardOutlined,
  DashboardSquare1Outlined,
  Envelope1Outlined,
  FilePencilOutlined,
  FilePlusCircleOutlined,
  Folder1Outlined,
  Gear1Outlined,
  TargetUserOutlined,
  Ticket1Outlined,
  User4Outlined,
} from "@lineiconshq/free-icons";
import { AppLineicon } from "@/components/icons/AppLineicon";

/** Maps keys from `constants/navigation.js` to Lineicons free outlined icons. */
const NAV_ICONS = {
  LayoutDashboard: DashboardSquare1Outlined,
  Users: User4Outlined,
  Target: TargetUserOutlined,
  Inbox: Envelope1Outlined,
  Ticket: Ticket1Outlined,
  Calendar: CalendarDaysOutlined,
  ClipboardList: ClipboardOutlined,
  FolderOpen: Folder1Outlined,
  FileSignature: FilePencilOutlined,
  Settings: Gear1Outlined,
  PlusCircle: FilePlusCircleOutlined,
};

/**
 * @param {{ name: string; className?: string; size?: number }} props
 */
export function NavIcon({ name, className, size = 20 }) {
  const icon = NAV_ICONS[name];
  if (!icon) return null;
  return <AppLineicon icon={icon} size={size} className={className} />;
}
