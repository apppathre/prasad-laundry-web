"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Banknote,
  Boxes,
  ChevronDown,
  ClipboardList,
  Factory,
  LayoutDashboard,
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
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  hint?: string;
  end?: boolean;
  icon: React.ComponentType<{ className?: string }>;
};

/** Everyday work — keep at the top, always visible */
const dailyNav: NavItem[] = [
  { href: "/admin/", label: "Dashboard", end: true, icon: LayoutDashboard, hint: "Today at a glance" },
  { href: "/admin/orders/", label: "Orders", icon: ClipboardList, hint: "Assign & track" },
  { href: "/admin/plant/", label: "Plant floor", icon: Factory, hint: "Wash queues" },
  { href: "/admin/clients/", label: "Clients", icon: Users, hint: "Retail & commercial" },
  { href: "/admin/labour/", label: "Labour sheet", icon: ClipboardList, hint: "Attendance & pay" },
  { href: "/admin/settlements/", label: "Settlements", icon: Banknote, hint: "Rider cash" },
  { href: "/admin/riders/", label: "Rider map", icon: MapPin, hint: "Live last-seen GPS" },
  { href: "/admin/accounts/", label: "Accounts", icon: Wallet, hint: "Money overview" },
];

/** Setup / masters — used less often, grouped together */
const mastersNav: NavItem[] = [
  { href: "/admin/services/", label: "Services", icon: Shirt, hint: "Wash, iron…" },
  { href: "/admin/items/", label: "Items", icon: Package, hint: "Shirt, sari…" },
  { href: "/admin/units/", label: "Units", icon: Ruler, hint: "Pcs, kg…" },
  { href: "/admin/rates/", label: "Rates", icon: Tags, hint: "Retail & commercial" },
  { href: "/admin/employees/", label: "Employees", icon: UserCog, hint: "Plant staff" },
];

const systemNav: NavItem[] = [
  { href: "/admin/settings/", label: "Settings", icon: Settings, hint: "Brand, site & bank" },
  { href: "/admin/health/", label: "Server health", icon: Activity, hint: "DB & table updates" },
  { href: "/admin/menus/", label: "Menus", icon: ListTree, hint: "Nav metadata" },
];

function isActive(pathname: string, item: NavItem) {
  if (item.end) return pathname === "/admin" || pathname === "/admin/";
  return pathname.startsWith(item.href.replace(/\/$/, ""));
}

function groupHasActive(pathname: string, items: NavItem[]) {
  return items.some((item) => isActive(pathname, item));
}

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = isActive(pathname, item);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={cn(
        "group relative flex min-h-11 items-center gap-3 rounded-xl px-2.5 py-2 transition-all duration-nav",
        active
          ? "bg-white/10 text-white shadow-sm"
          : "text-white/75 hover:bg-white/[0.07] hover:text-white",
      )}
    >
      <span
        className={cn(
          "absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full transition-opacity duration-nav",
          active ? "bg-copper opacity-100" : "opacity-0",
        )}
        aria-hidden
      />
      <span
        className={cn(
          "grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors duration-nav",
          active ? "bg-copper text-white shadow-soft" : "bg-white/10 text-white/80 group-hover:bg-white/15",
        )}
      >
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-tight">{item.label}</span>
        {item.hint && (
          <span className="mt-0.5 block truncate text-[11px] font-medium text-white/40">{item.hint}</span>
        )}
      </span>
    </Link>
  );
}

function CollapsibleGroup({
  title,
  subtitle,
  items,
  pathname,
  defaultOpen,
}: {
  title: string;
  subtitle: string;
  items: NavItem[];
  pathname: string;
  defaultOpen: boolean;
}) {
  const active = groupHasActive(pathname, items);
  const [open, setOpen] = useState(defaultOpen || active);

  useEffect(() => {
    if (active) setOpen(true);
  }, [active]);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border transition-colors duration-nav",
        open ? "border-white/15 bg-white/[0.05]" : "border-white/10 bg-white/[0.03]",
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2.5 text-left"
        aria-expanded={open}
      >
        <span>
          <span className="block text-[11px] font-bold uppercase tracking-wider text-white/55">{title}</span>
          <span className="text-[11px] text-white/35">{subtitle}</span>
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-white/50 transition-transform duration-nav",
            open && "rotate-180",
          )}
        />
      </button>
      {open && (
        <div className="space-y-0.5 px-1.5 pb-2">
          {items.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminNav() {
  const pathname = usePathname();
  const mastersOpen = useMemo(() => groupHasActive(pathname, mastersNav), [pathname]);
  const systemOpen = useMemo(() => groupHasActive(pathname, systemNav), [pathname]);

  return (
    <nav className="space-y-4" aria-label="Admin">
      <div>
        <p className="mb-1.5 px-1 text-[11px] font-bold uppercase tracking-wider text-white/45">Daily work</p>
        <div className="space-y-0.5">
          {dailyNav.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
        </div>
      </div>

      <CollapsibleGroup
        title="Masters & catalogue"
        subtitle="Set up once, change rarely"
        items={mastersNav}
        pathname={pathname}
        defaultOpen={mastersOpen}
      />

      <CollapsibleGroup
        title="System"
        subtitle="Settings & advanced"
        items={systemNav}
        pathname={pathname}
        defaultOpen={systemOpen}
      />
    </nav>
  );
}

/** Quick links used on the dashboard */
export const adminQuickLinks = [
  { href: "/admin/orders/", label: "Orders", icon: ClipboardList, tone: "copper" as const },
  { href: "/admin/plant/", label: "Plant floor", icon: Factory, tone: "water" as const },
  { href: "/admin/clients/", label: "Clients", icon: Users, tone: "navy" as const },
  { href: "/admin/riders/", label: "Rider map", icon: MapPin, tone: "copper" as const },
  { href: "/admin/labour/", label: "Labour", icon: Boxes, tone: "water" as const },
  { href: "/admin/settlements/", label: "Settlements", icon: Banknote, tone: "navy" as const },
];
