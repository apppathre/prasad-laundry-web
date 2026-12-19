"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { adminApi } from "@/lib/api";
import {
  AdminEmptyState,
  AdminPageHeader,
  AdminRecordCard,
  AdminSearchField,
  matchesQuery,
} from "@/components/admin/AdminListUi";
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
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const res = await load();
      setRows(res.rows);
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

  const filtered = useMemo(
    () =>
      rows.filter((row) =>
        matchesQuery(
          query,
          Object.values(row).map((v) => (v && typeof v === "object" ? JSON.stringify(v) : v)),
        ),
      ),
    [rows, query],
  );

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      await save(form);
      setMsg("Saved.");
      setForm({});
      setShowForm(false);
      refresh();
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } };
      setError(ax.response?.data?.message || "Save failed.");
    }
  }

  if (loading) return <Skeleton className="h-48 w-full" />;

  const primary = columns[0];

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title={title}
        sub={sub}
        count={filtered.length}
        actions={
          <Button type="button" onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4" />
            {showForm ? "Close form" : "Add new"}
          </Button>
        }
      />

      {showForm && (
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
                <Button type="submit" className="w-full sm:w-auto">
                  Save
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {msg && <p className="text-sm text-success">{msg}</p>}
      {error && <p className="text-sm text-danger">{error}</p>}

      <AdminSearchField value={query} onChange={setQuery} placeholder={`Search ${title.toLowerCase()}…`} />

      {filtered.length === 0 ? (
        <AdminEmptyState text={query ? "No matches for this search." : `No ${title.toLowerCase()} yet.`} />
      ) : (
        <>
          <div className="space-y-2 md:hidden">
            {filtered.map((row, i) => (
              <AdminRecordCard
                key={String(row.id ?? i)}
                title={primary?.render ? primary.render(row) : String(row[primary?.key] ?? "—")}
                meta={columns
                  .slice(1)
                  .map((c) => `${c.label}: ${c.render ? String(c.render(row) ?? "—") : String(row[c.key] ?? "—")}`)
                  .join(" · ")}
              />
            ))}
          </div>

          <Card className="hidden md:block">
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full min-w-[28rem] text-sm">
                <thead>
                  <tr className="border-b border-border bg-background/60 text-left text-xs uppercase tracking-wide text-muted">
                    {columns.map((c) => (
                      <th key={c.key} className="whitespace-nowrap px-3 py-3 sm:px-4">
                        {c.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row, i) => (
                    <tr key={String(row.id ?? i)} className="border-b border-border last:border-0">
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
        </>
      )}
    </div>
  );
}

export { adminApi };
