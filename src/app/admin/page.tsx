"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminApi } from "@/lib/api";
import { adminQuickLinks } from "@/components/admin/AdminNav";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function AdminDashboardPage() {
  const [data, setData] = useState<{
    orders_today: number;
    orders_open: number;
    clients: number;
    employees: number;
    revenue_today_label?: string;
    revenue_today?: number;
  } | null>(null);

  useEffect(() => {
    adminApi.dashboard().then(setData).catch(() => setData(null));
  }, []);

  if (!data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  const kpis = [
    { label: "Orders today", value: data.orders_today, href: "/admin/orders/" },
    { label: "Open orders", value: data.orders_open, href: "/admin/orders/" },
    { label: "Clients", value: data.clients, href: "/admin/clients/" },
    { label: "Employees", value: data.employees, href: "/admin/employees/" },
    { label: "Revenue today", value: data.revenue_today_label || data.revenue_today, href: "/admin/accounts/" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted">Start with today’s work — masters stay under Setup when you need them</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((k) => (
          <Link key={k.label} href={k.href} className="block transition hover:-translate-y-0.5">
            <Card className="h-full">
              <CardContent className="p-4">
                <p className="text-2xl font-extrabold text-foreground">{k.value}</p>
                <p className="text-xs text-muted">{k.label}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div>
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">Quick actions</h2>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {adminQuickLinks.map(({ href, label, icon: Icon, tone }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition hover:border-copper/40 hover:shadow-soft"
            >
              <span
                className={cn(
                  "grid h-10 w-10 place-items-center rounded-xl",
                  tone === "copper" && "bg-copper/15 text-copper",
                  tone === "water" && "bg-water/20 text-navy dark:text-water",
                  tone === "navy" && "bg-navy/10 text-navy dark:bg-white/10 dark:text-white",
                )}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="font-semibold">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
