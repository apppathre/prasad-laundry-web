"use client";

import { useEffect, useMemo, useState } from "react";
import { adminApi } from "@/lib/api";
import {
  AdminEmptyState,
  AdminPageHeader,
  AdminPager,
  AdminRecordCard,
  AdminSearchField,
  SerialBadge,
  matchesQuery,
  useAdminPager,
} from "@/components/admin/AdminListUi";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Page() {
  const [orders, setOrders] = useState<Array<Record<string, unknown>>>([]);
  const [riders, setRiders] = useState<Array<{ id: number; name: string }>>([]);
  const [statuses, setStatuses] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, { status: string; rider_id: string }>>({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  async function load() {
    setLoading(true);
    try {
      const res = await adminApi.orders();
      const payload = res.data;
      const list = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
      setOrders(list);
      setRiders(res.riders || []);
      setStatuses(res.statuses || []);
      const d: Record<string, { status: string; rider_id: string }> = {};
      list.forEach((o: { id: number; status: string; rider_id?: number }) => {
        d[o.id] = { status: o.status, rider_id: o.rider_id ? String(o.rider_id) : "" };
      });
      setDrafts(d);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () =>
      orders.filter((o) => {
        const client = String((o.client as { user?: { name?: string } })?.user?.name || "");
        const okQuery = matchesQuery(query, [o.order_number, o.status, client]);
        const okStatus = !statusFilter || String(o.status) === statusFilter;
        return okQuery && okStatus;
      }),
    [orders, query, statusFilter],
  );
  const pager = useAdminPager(filtered, `${query}|${statusFilter}`);

  async function saveOrder(id: number) {
    await adminApi.updateOrder(id, {
      status: drafts[id]?.status,
      rider_id: drafts[id]?.rider_id || null,
    });
    setMsg("Order updated.");
    load();
  }

  function OrderControls({ id, currentStatus }: { id: number; currentStatus: string }) {
    return (
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <select
          className="h-11 w-full rounded-xl border border-border bg-card px-2 text-sm sm:h-10 sm:w-auto"
          value={drafts[id]?.status || currentStatus}
          onChange={(e) => setDrafts((d) => ({ ...d, [id]: { ...d[id], status: e.target.value } }))}
        >
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </select>
        <select
          className="h-11 w-full rounded-xl border border-border bg-card px-2 text-sm sm:h-10 sm:w-auto"
          value={drafts[id]?.rider_id || ""}
          onChange={(e) => setDrafts((d) => ({ ...d, [id]: { ...d[id], rider_id: e.target.value } }))}
        >
          <option value="">Rider</option>
          {riders.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <Button size="sm" className="w-full sm:w-auto" onClick={() => saveOrder(id)}>
          Save
        </Button>
      </div>
    );
  }

  if (loading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-4">
      <AdminPageHeader title="Orders" sub="Assign riders and update status" count={filtered.length} />
      {msg && <p className="text-sm text-success">{msg}</p>}

      <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
        <AdminSearchField value={query} onChange={setQuery} placeholder="Search order or client…" />
        <select
          className="h-11 rounded-xl border border-border bg-card px-3 text-sm"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState text="No orders match this filter." />
      ) : (
        <>
          <div className="space-y-2 md:hidden">
            {pager.rows.map((o, i) => {
              const id = Number(o.id);
              return (
                <AdminRecordCard
                  key={id}
                  serial={pager.serial(i)}
                  title={String(o.order_number)}
                  meta={`${String((o.client as { user?: { name?: string } })?.user?.name || "—")} · ${String(o.status).replace(/_/g, " ")}`}
                >
                  <OrderControls id={id} currentStatus={String(o.status)} />
                </AdminRecordCard>
              );
            })}
          </div>

          <Card className="hidden md:block">
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-background/60 text-left text-xs uppercase text-muted">
                    <th className="px-4 py-3">S.No.</th>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Client</th>
                    <th className="px-4 py-3">Update</th>
                  </tr>
                </thead>
                <tbody>
                  {pager.rows.map((o, i) => {
                    const id = Number(o.id);
                    return (
                      <tr key={id} className="border-b last:border-0">
                        <td className="px-4 py-3">
                          <SerialBadge n={pager.serial(i)} />
                        </td>
                        <td className="px-4 py-3 font-semibold">{String(o.order_number)}</td>
                        <td className="px-4 py-3">
                          {String((o.client as { user?: { name?: string } })?.user?.name || "—")}
                        </td>
                        <td className="px-4 py-3">
                          <OrderControls id={id} currentStatus={String(o.status)} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
          <AdminPager
            page={pager.page}
            pageCount={pager.pageCount}
            from={pager.from}
            to={pager.to}
            total={pager.total}
            onPage={pager.setPage}
          />
        </>
      )}
    </div>
  );
}
