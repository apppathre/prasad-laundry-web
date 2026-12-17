"use client";

import MasterCrud, { adminApi } from "@/components/admin/MasterCrud";

export default function Page() {
  return (
    <MasterCrud
      title="Employees"
      sub="Plant labour roster"
      fields={[
        { key: "name", label: "Name" },
        { key: "phone", label: "Phone" },
        { key: "department", label: "Department" },
        { key: "basic_labour_rate", label: "Day rate", type: "number" },
      ]}
      columns={[
        { key: "name", label: "Name" },
        { key: "phone", label: "Phone" },
        { key: "department", label: "Dept" },
        { key: "basic_labour_rate", label: "Rate", render: (r) => `₹${Number(r.basic_labour_rate).toFixed(2)}` },
      ]}
      load={async () => {
        const res = await adminApi.employees();
        return { rows: res.data || [] };
      }}
      save={async (form) => {
        await adminApi.storeEmployee({ ...form, basic_labour_rate: Number(form.basic_labour_rate) });
      }}
    />
  );
}
