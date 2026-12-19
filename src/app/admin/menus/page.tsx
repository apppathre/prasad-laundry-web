"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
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

export default function Page() {
  const [menuList, setMenuList] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ menu_name: "", menu_level: "0", menu_controller: "" });
  const [msg, setMsg] = useState("");
  const [query, setQuery] = useState("");

  async function load() {
    setLoading(true);
    try {
      const res = await adminApi.menus();
      setMenuList(res.menuList || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () => menuList.filter((m) => matchesQuery(query, [m.id, m.menu_name, m.menu_controller, m.menu_level])),
    [menuList, query],
  );

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const res = await adminApi.storeMenu({
      menu_name: form.menu_name,
      menu_level: Number(form.menu_level),
      menu_controller: form.menu_controller || null,
      menu_mapped_under: 0,
      is_dropdown: false,
      is_active: true,
    });
    setMenuList(res.menuList || []);
    setMsg("Menu saved.");
    setForm({ menu_name: "", menu_level: "0", menu_controller: "" });
  }

  async function remove(id: number) {
    const res = await adminApi.destroyMenu(id);
    setMenuList(res.menuList || []);
  }

  if (loading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-4">
      <AdminPageHeader title="Menus" sub="Navigation metadata" count={filtered.length} />
      <Card>
        <CardContent className="space-y-3 p-4 sm:p-5">
          <form className="grid gap-3 sm:grid-cols-2 md:grid-cols-4" onSubmit={onSubmit}>
            <div>
              <Label>Name</Label>
              <Input required value={form.menu_name} onChange={(e) => setForm({ ...form, menu_name: e.target.value })} />
            </div>
            <div>
              <Label>Level</Label>
              <Input type="number" value={form.menu_level} onChange={(e) => setForm({ ...form, menu_level: e.target.value })} />
            </div>
            <div>
              <Label>Controller</Label>
              <Input value={form.menu_controller} onChange={(e) => setForm({ ...form, menu_controller: e.target.value })} />
            </div>
            <div className="flex items-end">
              <Button type="submit" className="w-full">
                Add
              </Button>
            </div>
          </form>
          {msg && <p className="text-sm text-success">{msg}</p>}
        </CardContent>
      </Card>

      <AdminSearchField value={query} onChange={setQuery} placeholder="Search menus…" />

      {filtered.length === 0 ? (
        <AdminEmptyState text="No menus match." />
      ) : (
        <>
          <div className="space-y-2 md:hidden">
            {filtered.map((m) => (
              <AdminRecordCard
                key={String(m.id)}
                title={String(m.menu_name)}
                meta={`Level ${String(m.menu_level)} · ${String(m.menu_controller || "—")}`}
              >
                <Button size="sm" variant="secondary" className="w-full" onClick={() => remove(Number(m.id))}>
                  Delete
                </Button>
              </AdminRecordCard>
            ))}
          </div>
          <Card className="hidden md:block">
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-background/60 text-left text-xs uppercase text-muted">
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Level</th>
                    <th className="px-4 py-3">Controller</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((m) => (
                    <tr key={String(m.id)} className="border-b last:border-0">
                      <td className="px-4 py-3">{String(m.id)}</td>
                      <td className="px-4 py-3">{String(m.menu_name)}</td>
                      <td className="px-4 py-3">{String(m.menu_level)}</td>
                      <td className="px-4 py-3">{String(m.menu_controller || "—")}</td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="secondary" onClick={() => remove(Number(m.id))}>
                          Delete
                        </Button>
                      </td>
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
