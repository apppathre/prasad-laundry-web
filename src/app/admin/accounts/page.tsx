"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Page() {
  const [data, setData] = useState<{ ledgers: Array<Record<string, unknown>>; invoices: Array<Record<string, unknown>> } | null>(null);

  useEffect(() => {
    adminApi.accounts().then(setData);
  }, []);

  if (!data) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Accounts</h1>
        <p className="text-sm text-muted">Ledgers and invoices</p>
      </div>
      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase text-muted">
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Balance</th>
              </tr>
            </thead>
            <tbody>
              {(data.ledgers || []).map((l) => (
                <tr key={String(l.id)} className="border-b">
                  <td className="px-4 py-3">{String((l.client as { user?: { name?: string } })?.user?.name || l.client_id)}</td>
                  <td className="px-4 py-3">{String(l.transaction_type)}</td>
                  <td className="px-4 py-3">₹{Number(l.amount).toFixed(2)}</td>
                  <td className="px-4 py-3">₹{Number(l.balance).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase text-muted">
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Total</th>
              </tr>
            </thead>
            <tbody>
              {(data.invoices || []).map((inv) => (
                <tr key={String(inv.id)} className="border-b">
                  <td className="px-4 py-3">{String(inv.invoice_number)}</td>
                  <td className="px-4 py-3">{String((inv.order as { order_number?: string })?.order_number || inv.order_id)}</td>
                  <td className="px-4 py-3">₹{Number(inv.total_amount).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
