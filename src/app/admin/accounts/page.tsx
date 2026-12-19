"use client";

import { useEffect, useMemo, useState } from "react";
import { adminApi } from "@/lib/api";
import {
  AdminEmptyState,
  AdminPageHeader,
  AdminRecordCard,
  AdminSearchField,
  matchesQuery,
} from "@/components/admin/AdminListUi";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Page() {
  const [data, setData] = useState<{
    ledgers: Array<Record<string, unknown>>;
    invoices: Array<Record<string, unknown>>;
  } | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    adminApi.accounts().then(setData);
  }, []);

  const ledgers = useMemo(
    () =>
      (data?.ledgers || []).filter((l) =>
        matchesQuery(query, [
          (l.client as { user?: { name?: string } })?.user?.name || l.client_id,
          l.transaction_type,
          l.amount,
        ]),
      ),
    [data, query],
  );
  const invoices = useMemo(
    () =>
      (data?.invoices || []).filter((inv) =>
        matchesQuery(query, [inv.invoice_number, (inv.order as { order_number?: string })?.order_number, inv.total_amount]),
      ),
    [data, query],
  );

  if (!data) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-4">
      <AdminPageHeader title="Accounts" sub="Ledgers and invoices" count={ledgers.length + invoices.length} />
      <AdminSearchField value={query} onChange={setQuery} placeholder="Search client, invoice, or order…" />

      <div>
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">Ledgers ({ledgers.length})</h2>
        {ledgers.length === 0 ? (
          <AdminEmptyState text="No ledger rows." />
        ) : (
          <>
            <div className="space-y-2 md:hidden">
              {ledgers.map((l) => (
                <AdminRecordCard
                  key={String(l.id)}
                  title={String((l.client as { user?: { name?: string } })?.user?.name || l.client_id)}
                  meta={`${String(l.transaction_type)} · ₹${Number(l.amount).toFixed(2)}`}
                >
                  <p className="text-sm font-semibold">Balance ₹{Number(l.balance).toFixed(2)}</p>
                </AdminRecordCard>
              ))}
            </div>
            <Card className="hidden md:block">
              <CardContent className="overflow-x-auto p-0">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-background/60 text-left text-xs uppercase text-muted">
                      <th className="px-4 py-3">Client</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ledgers.map((l) => (
                      <tr key={String(l.id)} className="border-b last:border-0">
                        <td className="px-4 py-3">
                          {String((l.client as { user?: { name?: string } })?.user?.name || l.client_id)}
                        </td>
                        <td className="px-4 py-3">{String(l.transaction_type)}</td>
                        <td className="px-4 py-3">₹{Number(l.amount).toFixed(2)}</td>
                        <td className="px-4 py-3">₹{Number(l.balance).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <div>
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">Invoices ({invoices.length})</h2>
        {invoices.length === 0 ? (
          <AdminEmptyState text="No invoices." />
        ) : (
          <>
            <div className="space-y-2 md:hidden">
              {invoices.map((inv) => (
                <AdminRecordCard
                  key={String(inv.id)}
                  title={String(inv.invoice_number)}
                  meta={`Order ${String((inv.order as { order_number?: string })?.order_number || inv.order_id)}`}
                >
                  <p className="text-sm font-semibold">₹{Number(inv.total_amount).toFixed(2)}</p>
                </AdminRecordCard>
              ))}
            </div>
            <Card className="hidden md:block">
              <CardContent className="overflow-x-auto p-0">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-background/60 text-left text-xs uppercase text-muted">
                      <th className="px-4 py-3">Invoice</th>
                      <th className="px-4 py-3">Order</th>
                      <th className="px-4 py-3">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((inv) => (
                      <tr key={String(inv.id)} className="border-b last:border-0">
                        <td className="px-4 py-3">{String(inv.invoice_number)}</td>
                        <td className="px-4 py-3">
                          {String((inv.order as { order_number?: string })?.order_number || inv.order_id)}
                        </td>
                        <td className="px-4 py-3">₹{Number(inv.total_amount).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
