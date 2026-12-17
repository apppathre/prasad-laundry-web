"use client";

import { useEffect, useState } from "react";
import MasterCrud, { adminApi } from "@/components/admin/MasterCrud";

export default function Page() {
  const [unitOptions, setUnitOptions] = useState<Array<{ value: string | number; label: string }>>([]);

  useEffect(() => {
    adminApi.items().then((res) => {
      setUnitOptions((res.units || []).map((u: { id: number; name: string }) => ({ value: u.id, label: u.name })));
    });
  }, []);

  if (!unitOptions.length) {
    return (
      <div className="space-y-3">
        <div className="h-8 w-40 animate-pulse rounded-xl bg-border" />
        <div className="h-48 animate-pulse rounded-2xl bg-border" />
      </div>
    );
  }

  return (
    <MasterCrud
      title="Items"
      sub="Catalog SKUs"
      fields={[
        { key: "code", label: "Code" },
        { key: "name", label: "Name" },
        { key: "category", label: "Category" },
        { key: "unit_id", label: "Unit", options: unitOptions },
      ]}
      columns={[
        { key: "code", label: "Code" },
        { key: "name", label: "Name" },
        { key: "category", label: "Category" },
        { key: "unit", label: "Unit", render: (r) => String((r.unit as { name?: string })?.name || "—") },
      ]}
      load={async () => {
        const res = await adminApi.items();
        return { rows: res.data || [], meta: { units: res.units } };
      }}
      save={async (form) => {
        await adminApi.storeItem({ ...form, unit_id: Number(form.unit_id) });
      }}
    />
  );
}
