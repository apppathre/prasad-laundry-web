import type { ComponentType } from "react";
import {
  Activity,
  Banknote,
  Boxes,
  ClipboardList,
  Factory,
  LayoutDashboard,
  Layers,
  ListTree,
  MapPin,
  Package,
  Ruler,
  Settings,
  Shirt,
  Tags,
  Users,
  UserCog,
  Wallet,
} from "lucide-react";

export type AdminNavItem = {
  href: string;
  label: string;
  hint?: string;
  end?: boolean;
  icon: ComponentType<{ className?: string }>;
};

export type AdminNavGroup = {
  id: string;
  label: string;
  shortLabel: string;
  icon: ComponentType<{ className?: string }>;
  /** Leaf groups have a single href and no second row */
  href?: string;
  end?: boolean;
  items: AdminNavItem[];
};

export const dailyNav: AdminNavItem[] = [
  { href: "/admin/", label: "Dashboard", end: true, icon: LayoutDashboard, hint: "Today at a glance" },
  { href: "/admin/orders/", label: "Orders", icon: ClipboardList, hint: "Assign & track" },
  { href: "/admin/plant/", label: "Plant floor", icon: Factory, hint: "Wash queues" },
  { href: "/admin/clients/", label: "Clients", icon: Users, hint: "Retail & commercial" },
  { href: "/admin/labour/", label: "Labour sheet", icon: ClipboardList, hint: "Attendance & pay" },
  { href: "/admin/settlements/", label: "Settlements", icon: Banknote, hint: "Rider cash" },
  { href: "/admin/riders/", label: "Rider map", icon: MapPin, hint: "Live last-seen GPS" },
  { href: "/admin/accounts/", label: "Accounts", icon: Wallet, hint: "Money overview" },
];

export const dailyWorkNav: AdminNavItem[] = dailyNav.filter((item) => !item.end);

export const mastersNav: AdminNavItem[] = [
  { href: "/admin/services/", label: "Services", icon: Shirt, hint: "Wash, iron…" },
  { href: "/admin/items/", label: "Items", icon: Package, hint: "Shirt, sari…" },
  { href: "/admin/units/", label: "Units", icon: Ruler, hint: "Pcs, kg…" },
  { href: "/admin/rates/", label: "Rates", icon: Tags, hint: "Retail & commercial" },
  { href: "/admin/employees/", label: "Employees", icon: UserCog, hint: "Plant staff" },
];

export const systemNav: AdminNavItem[] = [
  { href: "/admin/settings/", label: "Settings", icon: Settings, hint: "Brand, site & bank" },
  { href: "/admin/health/", label: "Server health", icon: Activity, hint: "DB & table updates" },
  { href: "/admin/menus/", label: "Menus", icon: ListTree, hint: "Nav metadata" },
];

/** Base-level groups for the tablet/mobile top scroll menu */
export const adminNavGroups: AdminNavGroup[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    shortLabel: "Home",
    icon: LayoutDashboard,
    href: "/admin/",
    end: true,
    items: [],
  },
  {
    id: "daily",
    label: "Daily work",
    shortLabel: "Daily",
    icon: ClipboardList,
    items: dailyWorkNav,
  },
  {
    id: "masters",
    label: "Masters",
    shortLabel: "Masters",
    icon: Layers,
    items: mastersNav,
  },
  {
    id: "system",
    label: "System",
    shortLabel: "System",
    icon: Settings,
    items: systemNav,
  },
];

export function isAdminNavActive(pathname: string, item: { href?: string; end?: boolean }) {
  if (!item.href) return false;
  if (item.end) return pathname === "/admin" || pathname === "/admin/";
  return pathname.startsWith(item.href.replace(/\/$/, ""));
}

export function groupHasActive(pathname: string, group: AdminNavGroup) {
  if (group.href) return isAdminNavActive(pathname, group);
  return group.items.some((item) => isAdminNavActive(pathname, item));
}

export function findActiveGroup(pathname: string): AdminNavGroup {
  return adminNavGroups.find((group) => groupHasActive(pathname, group)) || adminNavGroups[0];
}

export const adminQuickLinks = [
  { href: "/admin/orders/", label: "Orders", icon: ClipboardList, tone: "copper" as const },
  { href: "/admin/plant/", label: "Plant floor", icon: Factory, tone: "water" as const },
  { href: "/admin/clients/", label: "Clients", icon: Users, tone: "navy" as const },
  { href: "/admin/riders/", label: "Rider map", icon: MapPin, tone: "copper" as const },
  { href: "/admin/labour/", label: "Labour", icon: Boxes, tone: "water" as const },
  { href: "/admin/settlements/", label: "Settlements", icon: Banknote, tone: "navy" as const },
];
