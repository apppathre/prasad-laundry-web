"use client";

import { FormEvent, useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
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

  if (loading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Menus</h1>
        <p className="text-sm text-muted">Navigation metadata</p>
      </div>
      <Card>
        <CardContent className="space-y-3 p-5">
          <form className="grid gap-3 md:grid-cols-4" onSubmit={onSubmit}>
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
              <Button type="submit">Add</Button>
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
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Level</th>
                <th className="px-4 py-3">Controller</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {menuList.map((m) => (
                <tr key={String(m.id)} className="border-b">
                  <td className="px-4 py-3">{String(m.id)}</td>
                  <td className="px-4 py-3">{String(m.menu_name)}</td>
                  <td className="px-4 py-3">{String(m.menu_level)}</td>
                  <td className="px-4 py-3">{String(m.menu_controller || "—")}</td>
                  <td className="px-4 py-3">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={async () => {
                        const res = await adminApi.destroyMenu(Number(m.id));
                        setMenuList(res.menuList || []);
                      }}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
