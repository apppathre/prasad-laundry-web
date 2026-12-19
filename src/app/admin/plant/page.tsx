"use client";

import { useEffect, useMemo, useState } from "react";
import { adminApi } from "@/lib/api";
import {
  AdminEmptyState,
  AdminPageHeader,
  AdminPager,
  AdminSearchField,
  SerialBadge,
  matchesQuery,
  useAdminPager,
} from "@/components/admin/AdminListUi";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function Page() {
  const [queues, setQueues] = useState<Record<string, Array<Record<string, unknown>>>>({});
  const [statuses, setStatuses] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<string>("");
  const [query, setQuery] = useState("");

  async function load() {
    setLoading(true);
    try {
      const res = await adminApi.plant();
      const next = res.queues || {};
      setQueues(next);
      setStatuses(res.statuses || []);
      const keys = Object.keys(next);
      setActive((cur) => (cur && next[cur] ? cur : keys[0] || ""));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const names = useMemo(() => Object.keys(queues), [queues]);
  const list = queues[active] || [];
  const filtered = useMemo(
    () =>
      list.filter((o) =>
        matchesQuery(query, [
          o.order_number,
          o.status,
          (o.client as { user?: { name?: string } })?.user?.name,
        ]),
      ),
    [list, query],
  );
  const pager = useAdminPager(filtered, `${active}|${query}`);
  const total = names.reduce((n, key) => n + (queues[key]?.length || 0), 0);

  if (loading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-4">
      <AdminPageHeader title="Plant queues" sub="Floor processing boards" count={total} />

      <div className="sw-hscroll flex gap-2 overflow-x-auto pb-1">
        {names.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setActive(name)}
            className={cn(
              "min-h-10 shrink-0 rounded-full border px-3.5 text-sm font-semibold capitalize",
              active === name
                ? "border-copper bg-copper text-white"
                : "border-border bg-card text-muted hover:text-foreground",
            )}
          >
            {name.replace("_", " ")} ({queues[name]?.length || 0})
          </button>
        ))}
      </div>

      <AdminSearchField value={query} onChange={setQuery} placeholder="Search order or client…" />

      <Card>
        <CardContent className="space-y-2 p-4 sm:p-5">
          <h2 className="font-bold capitalize">
            {active.replace("_", " ") || "Queue"} ({filtered.length})
          </h2>
          {filtered.length === 0 ? (
            <AdminEmptyState text={query ? "No orders match this search." : "Empty queue"} />
          ) : (
            pager.rows.map((o, i) => (
              <div
                key={String(o.id)}
                className="flex flex-col gap-2 rounded-2xl border border-border bg-background/40 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <SerialBadge n={pager.serial(i)} />
                  <div className="min-w-0">
                  <p className="font-semibold">{String(o.order_number)}</p>
                  <p className="text-sm text-muted">
                    {String((o.client as { user?: { name?: string } })?.user?.name || "—")} ·{" "}
                    {String(o.status).replace(/_/g, " ")}
                  </p>
                  </div>
                </div>
                <select
                  className="h-11 w-full rounded-xl border border-border bg-card px-2 text-sm sm:h-10 sm:w-auto"
                  defaultValue=""
                  onChange={async (e) => {
                    if (!e.target.value) return;
                    await adminApi.movePlant(Number(o.id), { to_status: e.target.value, queue: active });
                    e.target.value = "";
                    load();
                  }}
                >
                  <option value="">Move to…</option>
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      {s.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>
            ))
          )}
          {filtered.length > 0 && (
            <AdminPager
              page={pager.page}
              pageCount={pager.pageCount}
              from={pager.from}
              to={pager.to}
              total={pager.total}
              onPage={pager.setPage}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
