"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Page() {
  const [queues, setQueues] = useState<Record<string, Array<Record<string, unknown>>>>({});
  const [statuses, setStatuses] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await adminApi.plant();
      setQueues(res.queues || {});
      setStatuses(res.statuses || []);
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
        <h1 className="text-2xl font-bold">Plant queues</h1>
        <p className="text-sm text-muted">Floor processing boards</p>
      </div>
      {Object.entries(queues).map(([name, list]) => (
        <Card key={name}>
          <CardContent className="p-5">
            <h2 className="mb-3 font-bold capitalize">
              {name.replace("_", " ")} ({list.length})
            </h2>
            <div className="space-y-2">
              {list.map((o) => (
                <div key={String(o.id)} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3">
                  <div>
                    <p className="font-semibold">{String(o.order_number)}</p>
                    <p className="text-sm text-muted">
                      {String((o.client as { user?: { name?: string } })?.user?.name || "—")} · {String(o.status)}
                    </p>
                  </div>
                  <select
                    className="h-10 rounded-xl border px-2 text-sm"
                    defaultValue=""
                    onChange={async (e) => {
                      if (!e.target.value) return;
                      await adminApi.movePlant(Number(o.id), { to_status: e.target.value, queue: name });
                      e.target.value = "";
                      load();
                    }}
                  >
                    <option value="">Move to…</option>
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
              {!list.length && <p className="text-sm text-muted">Empty queue</p>}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
