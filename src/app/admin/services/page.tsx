"use client";

import MasterCrud, { adminApi } from "@/components/admin/MasterCrud";

export default function Page() {
  return (
    <MasterCrud
      title="Services"
      sub="Wash, iron, dry clean"
      fields={[
        { key: "code", label: "Code" },
        { key: "name", label: "Name" },
        { key: "tat_hours", label: "TAT hours", type: "number" },
      ]}
      columns={[
        { key: "code", label: "Code" },
        { key: "name", label: "Name" },
        { key: "tat_hours", label: "TAT", render: (r) => `${r.tat_hours}h` },
      ]}
      load={async () => {
        const res = await adminApi.services();
        return { rows: res.data || [] };
      }}
      save={async (form) => {
        await adminApi.storeService({ ...form, tat_hours: Number(form.tat_hours) });
      }}
    />
  );
}
