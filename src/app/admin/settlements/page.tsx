"use client";

import { FormEvent, useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export default function Page() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [riders, setRiders] = useState<Array<{ id: number; name: string }>>([]);
  const [form, setForm] = useState({ rider_id: "", collected_amount: "", deposited_amount: "" });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  async function load() {
    setLoading(true);
    try {
      const res = await adminApi.settlements();
      setRows(res.data || []);
      setRiders(res.riders || []);
      if (!form.rider_id && res.riders?.[0]) setForm((f) => ({ ...f, rider_id: String(res.riders[0].id) }));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await adminApi.storeSettlement({
      rider_id: Number(form.rider_id),
      collected_amount: Number(form.collected_amount),
      deposited_amount: Number(form.deposited_amount),
    });
    setMsg("Settlement confirmed.");
    setForm((f) => ({ ...f, collected_amount: "", deposited_amount: "" }));
    load();
  }

  if (loading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Rider settlements</h1>
        <p className="text-sm text-muted">Cash collected vs deposited</p>
      </div>
      <Card>
        <CardContent className="space-y-3 p-5">
          <form className="grid gap-3 md:grid-cols-4" onSubmit={onSubmit}>
            <div>
              <Label>Rider</Label>
              <select className="flex h-11 w-full rounded-xl border px-3 text-sm" value={form.rider_id} onChange={(e) => setForm({ ...form, rider_id: e.target.value })}>
                {riders.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Collected</Label>
              <Input type="number" step="0.01" required value={form.collected_amount} onChange={(e) => setForm({ ...form, collected_amount: e.target.value })} />
            </div>
            <div>
              <Label>Deposited</Label>
              <Input type="number" step="0.01" required value={form.deposited_amount} onChange={(e) => setForm({ ...form, deposited_amount: e.target.value })} />
            </div>
            <div className="flex items-end">
              <Button type="submit">Confirm</Button>
            </div>
          </form>
          {msg && <p className="text-sm text-success">{msg}</p>}
        </CardContent>
      </Card>
      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase text-muted">
                <th className="px-4 py-3">Rider</th>
                <th className="px-4 py-3">Collected</th>
                <th className="px-4 py-3">Deposited</th>
                <th className="px-4 py-3">Discrepancy</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={String(s.id)} className="border-b">
                  <td className="px-4 py-3">{String((s.rider as { name?: string })?.name || s.rider_id)}</td>
                  <td className="px-4 py-3">₹{Number(s.collected_amount).toFixed(2)}</td>
                  <td className="px-4 py-3">₹{Number(s.deposited_amount).toFixed(2)}</td>
                  <td className="px-4 py-3">₹{Number(s.discrepancy).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
