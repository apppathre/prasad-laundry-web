"use client";

import MasterCrud, { adminApi } from "@/components/admin/MasterCrud";

export default function Page() {
  return (
    <MasterCrud
      title="Clients"
      sub="Customer profiles"
      fields={[
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Phone" },
        {
          key: "client_type",
          label: "Type",
          options: [
            { value: "retail", label: "Retail" },
            { value: "commercial", label: "Commercial" },
          ],
        },
        { key: "company_name", label: "Company" },
      ]}
      columns={[
        { key: "user", label: "Name", render: (r) => String((r.user as { name?: string })?.name || "—") },
        { key: "email", label: "Email", render: (r) => String((r.user as { email?: string })?.email || "—") },
        { key: "client_type", label: "Type" },
      ]}
      load={async () => {
        const res = await adminApi.clients();
        return { rows: res.data || [] };
      }}
      save={async (form) => {
        await adminApi.storeClient(form);
      }}
    />
  );
}
