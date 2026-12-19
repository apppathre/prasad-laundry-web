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
  flattenSearchValues,
  matchesQuery,
  useAdminPager,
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

function emptyForm(fields: Field[]) {
  const next: Record<string, unknown> = {};
  fields.forEach((f) => {
    if (f.options?.[0]) next[f.key] = f.options[0].value;
  });
  return next;
}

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
  const [form, setForm] = useState<Record<string, unknown>>(() => emptyForm(fields));
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const res = await load();
      setRows(res.rows);
      setError("");
    } catch {
      setError("Load failed.");
    } finally {
      setLoading(false);
      setReady(true);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(
    () => rows.filter((row) => matchesQuery(query, flattenSearchValues(row))),
    [rows, query],
  );
  const pager = useAdminPager(filtered, query);

  function openAdd() {
    setForm(emptyForm(fields));
    setFormError("");
    setShowForm(true);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    setFormError("");
    setSaving(true);
    try {
      await save(form);
      setMsg("Saved.");
      setForm(emptyForm(fields));
      setShowForm(false);
      refresh();
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } };
      setFormError(ax.response?.data?.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  if (!ready && loading) return <Skeleton className="h-48 w-full" />;

  const primary = columns[0];

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title={title}
        sub={sub}
        count={filtered.length}
        actions={<AdminAddButton label="Add" onClick={openAdd} />}
      />

      {msg && <p className="text-sm text-success">{msg}</p>}
      {error && <p className="text-sm text-danger">{error}</p>}

      <AdminSearchField value={query} onChange={setQuery} placeholder={`Search ${title.toLowerCase()}…`} />

      {filtered.length === 0 ? (
        <AdminEmptyState text={query ? "No matches for this search." : `No ${title.toLowerCase()} yet.`} />
      ) : (
        <>
          <div className="space-y-2 md:hidden">
            {pager.rows.map((row, i) => (
              <AdminRecordCard
                key={String(row.id ?? i)}
                serial={pager.serial(i)}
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
                    <th className="whitespace-nowrap px-3 py-3 sm:px-4">S.No.</th>
                    {columns.map((c) => (
                      <th key={c.key} className="whitespace-nowrap px-3 py-3 sm:px-4">
                        {c.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pager.rows.map((row, i) => (
                    <tr key={String(row.id ?? i)} className="border-b border-border last:border-0">
                      <td className="px-3 py-3 sm:px-4">
                        <SerialBadge n={pager.serial(i)} />
                      </td>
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
          if (!open) setFormError("");
        }}
        title={`Add ${title.replace(/s$/, "").toLowerCase()}`}
        error={formError}
      >
        <form className="grid gap-3" onSubmit={onSubmit}>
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
          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </form>
      </AdminFormDialog>
    </div>
  );
}

export { adminApi };
