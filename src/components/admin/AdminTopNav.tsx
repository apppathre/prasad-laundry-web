"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  adminNavGroups,
  findActiveGroup,
  groupHasActive,
  isAdminNavActive,
  type AdminNavGroup,
} from "@/components/admin/adminNavModel";
import { cn } from "@/lib/utils";

function scrollActiveIntoView(scroller: HTMLElement | null) {
  if (!scroller) return;
  const active = scroller.querySelector<HTMLElement>('[data-admin-active="true"]');
  active?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
}

export default function AdminTopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const routeGroup = findActiveGroup(pathname);
  const [openGroupId, setOpenGroupId] = useState(routeGroup.id);
  const baseRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpenGroupId(routeGroup.id);
  }, [routeGroup.id]);

  const openGroup: AdminNavGroup =
    adminNavGroups.find((g) => g.id === openGroupId) || routeGroup;
  const showSub = openGroup.items.length > 0;

  useEffect(() => {
    scrollActiveIntoView(baseRef.current);
    scrollActiveIntoView(subRef.current);
  }, [pathname, openGroupId, showSub]);

  function onBaseClick(group: AdminNavGroup) {
    if (group.href) {
      setOpenGroupId(group.id);
      router.push(group.href);
      return;
    }
    setOpenGroupId(group.id);
    const alreadyHere = groupHasActive(pathname, group);
    if (!alreadyHere && group.items[0]) {
      router.push(group.items[0].href);
    }
  }

  return (
    <div className="border-t border-white/10 bg-navy/95 text-white">
      <div
        ref={baseRef}
        className="sw-hscroll flex gap-2 overflow-x-auto px-3 py-2"
        role="tablist"
        aria-label="Admin sections"
      >
        {adminNavGroups.map((group) => {
          const selected = openGroupId === group.id;
          const routeActive = groupHasActive(pathname, group);
          const Icon = group.icon;
          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={selected}
              data-admin-active={routeActive || selected ? "true" : "false"}
              onClick={() => onBaseClick(group)}
              className={cn(
                "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition",
                selected
                  ? "border-copper bg-copper text-white shadow-soft"
                  : routeActive
                    ? "border-white/30 bg-white/15 text-white"
                    : "border-white/15 bg-white/5 text-white/75 hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {group.shortLabel}
            </button>
          );
        })}
      </div>

      {showSub && (
        <div
          ref={subRef}
          className="sw-hscroll flex gap-2 overflow-x-auto border-t border-white/10 px-3 py-2"
          role="navigation"
          aria-label={`${openGroup.label} pages`}
        >
          {openGroup.items.map((item) => {
            const active = isAdminNavActive(pathname, item);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                data-admin-active={active ? "true" : "false"}
                className={cn(
                  "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition",
                  active
                    ? "border-copper/70 bg-white text-navy shadow-sm"
                    : "border-white/10 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
