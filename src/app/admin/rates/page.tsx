"use client";

import { useEffect, useState } from "react";
import MasterCrud, { adminApi } from "@/components/admin/MasterCrud";

export default function Page() {
  const [ready, setReady] = useState(false);
  const [opts, setOpts] = useState<{
    items: Array<{ value: string | number; label: string }>;
    services: Array<{ value: string | number; label: string }>;
    units: Array<{ value: string | number; label: string }>;
  }>({ items: [], services: [], units: [] });

  useEffect(() => {
    adminApi.rates().then((res) => {
      setOpts({
        items: (res.items || []).map((i: { id: number; name: string }) => ({ value: i.id, label: i.name })),
        services: (res.services || []).map((s: { id: number; name: string }) => ({ value: s.id, label: s.name })),
        units: (res.units || []).map((u: { id: number; name: string }) => ({ value: u.id, label: u.name })),
      });
      setReady(true);
    });
  }, []);

  if (!ready) {
    return (
      <div className="space-y-3">
        <div className="h-8 w-40 animate-pulse rounded-xl bg-border" />
        <div className="h-48 animate-pulse rounded-2xl bg-border" />
      </div>
    );
  }

  return (
    <MasterCrud
      title="Rates"
      sub="Price matrix"
      fields={[
        { key: "item_id", label: "Item", options: opts.items },
        { key: "service_id", label: "Service", options: opts.services },
        { key: "unit_id", label: "Unit", options: opts.units },
        {
          key: "client_type",
          label: "Client type",
          options: [
            { value: "retail", label: "Retail" },
            { value: "commercial", label: "Commercial" },
          ],
        },
        { key: "base_price", label: "Base price", type: "number" },
      ]}
      columns={[
        { key: "item", label: "Item", render: (r) => String((r.item as { name?: string })?.name || "—") },
        { key: "service", label: "Service", render: (r) => String((r.service as { name?: string })?.name || "—") },
        { key: "client_type", label: "Type" },
        { key: "base_price", label: "Price", render: (r) => `₹${Number(r.base_price).toFixed(2)}` },
      ]}
      load={async () => {
        const res = await adminApi.rates();
        return { rows: res.data || [] };
      }}
      save={async (form) => {
        await adminApi.storeRate({
          ...form,
          item_id: Number(form.item_id),
          service_id: Number(form.service_id),
          unit_id: Number(form.unit_id),
          base_price: Number(form.base_price),
        });
      }}
    />
  );
}
