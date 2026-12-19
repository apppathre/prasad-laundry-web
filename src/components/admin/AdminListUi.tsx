"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const ADMIN_PAGE_SIZE = 10;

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

export function AdminAddButton({
  label = "Add",
  onClick,
}: {
  label?: string;
  onClick: () => void;
}) {
  return (
    <Button type="button" onClick={onClick} className="w-full sm:w-auto">
      <Plus className="h-4 w-4" />
      {label}
    </Button>
  );
}

export function AdminFormDialog({
  open,
  onOpenChange,
  title,
  error,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {error && <p className="mb-3 text-sm text-danger">{error}</p>}
        {children}
      </DialogContent>
    </Dialog>
  );
}

export function AdminEmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/60 px-4 py-10 text-center text-sm text-muted">
      {text}
    </div>
  );
}

export function SerialBadge({ n }: { n: number }) {
  return (
    <span className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md bg-navy/10 px-1.5 text-[11px] font-bold tabular-nums text-navy dark:bg-white/10 dark:text-white">
      {n}
    </span>
  );
}

export function AdminRecordCard({
  title,
  meta,
  serial,
  children,
  className,
}: {
  title: React.ReactNode;
  meta?: React.ReactNode;
  serial?: number;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-3.5 shadow-sm", className)}>
      <div className="flex items-start gap-2.5">
        {typeof serial === "number" && <SerialBadge n={serial} />}
        <div className="min-w-0 flex-1">
          <div className="font-semibold leading-snug">{title}</div>
          {meta && <div className="mt-1 text-sm text-muted">{meta}</div>}
        </div>
      </div>
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}

export function flattenSearchValues(value: unknown, acc: unknown[] = []): unknown[] {
  if (value == null) return acc;
  if (typeof value === "object") {
    if (Array.isArray(value)) {
      value.forEach((item) => flattenSearchValues(item, acc));
    } else {
      Object.values(value as Record<string, unknown>).forEach((item) => flattenSearchValues(item, acc));
    }
    return acc;
  }
  acc.push(value);
  return acc;
}

export function matchesQuery(query: string, values: Array<unknown>) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return values.some((v) => {
    if (v && typeof v === "object") {
      return flattenSearchValues(v).some((item) => String(item ?? "").toLowerCase().includes(q));
    }
    return String(v ?? "").toLowerCase().includes(q);
  });
}

export function useAdminPager<T>(items: T[], resetKey: string | number = "") {
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [resetKey]);

  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE) || 1);
  const current = Math.min(Math.max(1, page), pageCount);
  const start = total === 0 ? 0 : (current - 1) * ADMIN_PAGE_SIZE;
  const rows = items.slice(start, start + ADMIN_PAGE_SIZE);

  useEffect(() => {
    if (page !== current) setPage(current);
  }, [page, current]);

  return {
    page: current,
    setPage,
    pageCount,
    rows,
    total,
    from: total === 0 ? 0 : start + 1,
    to: Math.min(start + ADMIN_PAGE_SIZE, total),
    serial: (index: number) => start + index + 1,
  };
}

export function AdminPager({
  page,
  pageCount,
  from,
  to,
  total,
  onPage,
}: {
  page: number;
  pageCount: number;
  from: number;
  to: number;
  total: number;
  onPage: (page: number) => void;
}) {
  if (total === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card px-3 py-2">
      <p className="text-xs text-muted">
        Showing {from}–{to} of {total}
      </p>
      <div className="flex items-center gap-1.5">
        <Button type="button" size="sm" variant="secondary" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </Button>
        <span className="min-w-[5.5rem] text-center text-xs font-semibold tabular-nums">
          Page {page} of {pageCount}
        </span>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={page >= pageCount}
          onClick={() => onPage(page + 1)}
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
