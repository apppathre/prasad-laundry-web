"use client";

import { FormEvent, useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export default function Page() {
  const [form, setForm] = useState<Record<string, unknown> | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    adminApi.settings().then((res) =>
      setForm({
        ...res.settings,
        razorpay_enabled: res.settings.razorpay_enabled === "1" || res.settings.razorpay_enabled === true,
      }),
    );
  }, []);

  if (!form) return <Skeleton className="h-64 w-full" />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await adminApi.updateSettings(form);
    setMsg("Settings saved.");
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted">Currency and company bank</p>
      </div>
      <Card>
        <CardContent className="p-5">
          <form className="grid gap-3 md:grid-cols-2" onSubmit={onSubmit}>
            {["currency_code", "currency_symbol", "currency_locale", "company_bank_name", "company_account_number", "company_ifsc", "company_upi_vpa"].map((key) => (
              <div key={key}>
                <Label>{key.replace(/_/g, " ")}</Label>
                <Input value={String(form[key] ?? "")} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              </div>
            ))}
            <div>
              <Label>Display mode</Label>
              <select
                className="flex h-11 w-full rounded-xl border px-3 text-sm"
                value={String(form.currency_display_mode || "totals")}
                onChange={(e) => setForm({ ...form, currency_display_mode: e.target.value })}
              >
                <option value="note">Note</option>
                <option value="lines">Lines</option>
                <option value="totals">Totals</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={!!form.razorpay_enabled}
                onChange={(e) => setForm({ ...form, razorpay_enabled: e.target.checked })}
              />
              Razorpay enabled
            </label>
            <div className="md:col-span-2">
              <Button type="submit">Save settings</Button>
            </div>
          </form>
          {msg && <p className="mt-3 text-sm text-success">{msg}</p>}
        </CardContent>
      </Card>
    </div>
  );
}
