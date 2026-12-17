"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarClock, Home, ListOrdered, User } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/app/", label: "Home", icon: Home },
  { href: "/app/orders/", label: "Orders", icon: ListOrdered },
  { href: "/app/book/", label: "Book", icon: CalendarClock },
  { href: "/app/profile/", label: "Profile", icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-[max(0.85rem,env(safe-area-inset-bottom))]">
      <nav
        className="sw-nav-glass pointer-events-auto flex h-[68px] w-full max-w-[22.5rem] items-stretch gap-0.5 rounded-pill border px-1.5 shadow-float-lg"
        aria-label="Main"
      >
        {tabs.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/app/"
              ? pathname === "/app" || pathname === "/app/"
              : pathname.startsWith(href.replace(/\/$/, ""));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-[10px] font-semibold transition-all duration-nav",
                active ? "text-copper" : "text-muted hover:text-foreground",
              )}
            >
              <span
                className={cn(
                  "grid h-9 w-11 place-items-center rounded-full transition-all duration-nav",
                  active && "sw-tab-pop bg-copper text-white shadow-soft",
                )}
              >
                <Icon
                  className={cn(
                    "h-[18px] w-[18px] transition-transform duration-nav",
                    active && "scale-105 text-white",
                  )}
                />
              </span>
              <span className={cn("leading-none", active ? "font-bold text-copper" : "")}>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
