"use client";

import { FormEvent, useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

type Field = {
  key: string;
  label: string;
  type?: string;
  options?: Array<{ value: string | number; label: string }>;
};

export default function MasterCrud({
  title,
  sub,
  load,
  save,
  fields,
  columns,
}: {
  title: string;
  sub: string;
  load: () => Promise<{ rows: Record<string, unknown>[]; meta?: Record<string, unknown> }>;
  save: (form: Record<string, unknown>) => Promise<void>;
  fields: Field[];
  columns: Array<{ key: string; label: string; render?: (row: Record<string, unknown>) => React.ReactNode }>;
}) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [meta, setMeta] = useState<Record<string, unknown>>({});
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true);
    try {
      const res = await load();
      setRows(res.rows);
      setMeta(res.meta || {});
    } catch {
      setError("Load failed.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      await save(form);
      setMsg("Saved.");
      setForm({});
      refresh();
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } };
      setError(ax.response?.data?.message || "Save failed.");
    }
  }

  if (loading) return <Skeleton className="h-48 w-full" />;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold sm:text-2xl">{title}</h1>
        <p className="text-sm text-muted">{sub}</p>
      </div>
      <Card>
        <CardContent className="space-y-3 p-4 sm:p-5">
          <form className="grid gap-3 sm:grid-cols-2 md:grid-cols-3" onSubmit={onSubmit}>
            {fields.map((f) => (
              <div key={f.key}>
                <Label>{f.label}</Label>
                {f.options ? (
                  <select
                    className="flex h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
                    value={String(form[f.key] ?? f.options[0]?.value ?? "")}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  >
                    {f.options.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    type={f.type || "text"}
                    value={String(form[f.key] ?? "")}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    required={f.type !== "checkbox"}
                  />
                )}
              </div>
            ))}
            <div className="flex items-end">
              <Button type="submit">Save</Button>
            </div>
          </form>
          {msg && <p className="text-sm text-success">{msg}</p>}
          {error && <p className="text-sm text-danger">{error}</p>}
        </CardContent>
      </Card>
      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[28rem] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                {columns.map((c) => (
                  <th key={c.key} className="whitespace-nowrap px-3 py-3 sm:px-4">
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={String(row.id ?? i)} className="border-b border-border">
                  {columns.map((c) => (
                    <td key={c.key} className="px-3 py-3 sm:px-4">
                      {c.render ? c.render(row) : String(row[c.key] ?? "—")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
      {/* silence unused meta */}
      <span className="hidden">{JSON.stringify(meta).slice(0, 0)}</span>
    </div>
  );
}

export { adminApi };
