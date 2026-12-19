"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function AdminPageHeader({
  title,
  sub,
  count,
  actions,
}: {
  title: string;
  sub?: string;
  count?: number;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
          {typeof count === "number" && (
            <span className="rounded-full bg-navy/10 px-2.5 py-0.5 text-xs font-bold text-navy dark:bg-white/10 dark:text-white">
              {count}
            </span>
          )}
        </div>
        {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
      </div>
      {actions}
    </div>
  );
}

export function AdminSearchField({
  value,
  onChange,
  placeholder = "Search…",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pl-9"
      />
    </div>
  );
}

export function AdminEmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/60 px-4 py-10 text-center text-sm text-muted">
      {text}
    </div>
  );
}

export function AdminRecordCard({
  title,
  meta,
  children,
  className,
}: {
  title: React.ReactNode;
  meta?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-3.5 shadow-sm", className)}>
      <div className="min-w-0">
        <div className="font-semibold leading-snug">{title}</div>
        {meta && <div className="mt-1 text-sm text-muted">{meta}</div>}
      </div>
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}

export function matchesQuery(query: string, values: Array<unknown>) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return values.some((v) => String(v ?? "").toLowerCase().includes(q));
}
