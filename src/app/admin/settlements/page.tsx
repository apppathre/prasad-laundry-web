"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { adminApi } from "@/lib/api";
import {
  AdminAddButton,
  AdminEmptyState,
  AdminFormDialog,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export default function Page() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [riders, setRiders] = useState<Array<{ id: number; name: string }>>([]);
  const [form, setForm] = useState({ rider_id: "", collected_amount: "", deposited_amount: "" });
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await adminApi.settlements();
      setRows(res.data || []);
      setRiders(res.riders || []);
      setForm((f) => ({
        ...f,
        rider_id: f.rider_id || (res.riders?.[0] ? String(res.riders[0].id) : ""),
      }));
    } finally {
      setLoading(false);
      setReady(true);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () =>
      rows.filter((s) =>
        matchesQuery(query, [(s.rider as { name?: string })?.name || s.rider_id, s.collected_amount, s.deposited_amount]),
      ),
    [rows, query],
  );
  const pager = useAdminPager(filtered, query);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await adminApi.storeSettlement({
        rider_id: Number(form.rider_id),
        collected_amount: Number(form.collected_amount),
        deposited_amount: Number(form.deposited_amount),
      });
      setMsg("Settlement confirmed.");
      setForm((f) => ({ ...f, collected_amount: "", deposited_amount: "" }));
      setShowForm(false);
      load();
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } };
      setError(ax.response?.data?.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  if (!ready && loading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Rider settlements"
        sub="Cash collected vs deposited"
        count={filtered.length}
        actions={
          <AdminAddButton
            label="Add"
            onClick={() => {
              setError("");
              setShowForm(true);
            }}
          />
        }
      />
      {msg && <p className="text-sm text-success">{msg}</p>}

      <AdminSearchField value={query} onChange={setQuery} placeholder="Search rider…" />

      {filtered.length === 0 ? (
        <AdminEmptyState text={query ? "No settlements match this search." : "No settlements yet."} />
      ) : (
        <>
          <div className="space-y-2 md:hidden">
            {pager.rows.map((s, i) => (
              <AdminRecordCard
                key={String(s.id)}
                serial={pager.serial(i)}
                title={String((s.rider as { name?: string })?.name || s.rider_id)}
                meta={`Collected ₹${Number(s.collected_amount).toFixed(2)} · Deposited ₹${Number(s.deposited_amount).toFixed(2)}`}
              >
                <p className="text-sm font-semibold">Discrepancy ₹{Number(s.discrepancy).toFixed(2)}</p>
              </AdminRecordCard>
            ))}
          </div>
          <Card className="hidden md:block">
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-background/60 text-left text-xs uppercase text-muted">
                    <th className="px-4 py-3">S.No.</th>
                    <th className="px-4 py-3">Rider</th>
                    <th className="px-4 py-3">Collected</th>
                    <th className="px-4 py-3">Deposited</th>
                    <th className="px-4 py-3">Discrepancy</th>
                  </tr>
                </thead>
                <tbody>
                  {pager.rows.map((s, i) => (
                    <tr key={String(s.id)} className="border-b last:border-0">
                      <td className="px-4 py-3">
                        <SerialBadge n={pager.serial(i)} />
                      </td>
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

      <AdminFormDialog
        open={showForm}
        onOpenChange={(open) => {
          setShowForm(open);
          if (!open) setError("");
        }}
        title="Add settlement"
        error={error}
      >
        <form className="grid gap-3" onSubmit={onSubmit}>
          <div>
            <Label>Rider</Label>
            <select
              className="flex h-11 w-full rounded-xl border px-3 text-sm"
              value={form.rider_id}
              onChange={(e) => setForm({ ...form, rider_id: e.target.value })}
            >
              {riders.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Collected</Label>
            <Input
              type="number"
              step="0.01"
              required
              value={form.collected_amount}
              onChange={(e) => setForm({ ...form, collected_amount: e.target.value })}
            />
          </div>
          <div>
            <Label>Deposited</Label>
            <Input
              type="number"
              step="0.01"
              required
              value={form.deposited_amount}
              onChange={(e) => setForm({ ...form, deposited_amount: e.target.value })}
            />
          </div>
          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Confirm"}
            </Button>
          </div>
        </form>
      </AdminFormDialog>
    </div>
  );
}
