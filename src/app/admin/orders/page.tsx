"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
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

  async function load() {
    setLoading(true);
    try {
      const res = await adminApi.orders();
      const list = res.data?.data || res.data || [];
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

  if (loading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Orders</h1>
        <p className="text-sm text-muted">Assign riders and update status</p>
      </div>
      {msg && <p className="text-sm text-success">{msg}</p>}
      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase text-muted">
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Update</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const id = Number(o.id);
                return (
                  <tr key={id} className="border-b">
                    <td className="px-4 py-3 font-semibold">{String(o.order_number)}</td>
                    <td className="px-4 py-3">
                      {String((o.client as { user?: { name?: string } })?.user?.name || "—")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <select
                          className="h-10 rounded-xl border px-2"
                          value={drafts[id]?.status || String(o.status)}
                          onChange={(e) =>
                            setDrafts((d) => ({ ...d, [id]: { ...d[id], status: e.target.value } }))
                          }
                        >
                          {statuses.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <select
                          className="h-10 rounded-xl border px-2"
                          value={drafts[id]?.rider_id || ""}
                          onChange={(e) =>
                            setDrafts((d) => ({ ...d, [id]: { ...d[id], rider_id: e.target.value } }))
                          }
                        >
                          <option value="">Rider</option>
                          {riders.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name}
                            </option>
                          ))}
                        </select>
                        <Button
                          size="sm"
                          onClick={async () => {
                            await adminApi.updateOrder(id, {
                              status: drafts[id]?.status,
                              rider_id: drafts[id]?.rider_id || null,
                            });
                            setMsg("Order updated.");
                            load();
                          }}
                        >
                          Save
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
