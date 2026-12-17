"use client";

import MasterCrud, { adminApi } from "@/components/admin/MasterCrud";

export default function Page() {
  return (
    <MasterCrud
      title="Units"
      sub="Measurement units"
      fields={[
        { key: "code", label: "Code" },
        { key: "name", label: "Name" },
      ]}
      columns={[
        { key: "code", label: "Code" },
        { key: "name", label: "Name" },
        { key: "is_active", label: "Active", render: (r) => (r.is_active ? "Yes" : "No") },
      ]}
      load={async () => {
        const res = await adminApi.units();
        return { rows: res.data || [] };
      }}
      save={async (form) => {
        await adminApi.storeUnit({ ...form, allows_decimal: false });
      }}
    />
  );
}
