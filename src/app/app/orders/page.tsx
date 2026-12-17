"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Package } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Array<{ id: number; order_number: string; status: string; total_amount: number; totals_label?: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/orders")
      .then((res) => setOrders(res.data?.data || res.data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-3 p-4">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4">
      <h1 className="text-xl font-bold">Your orders</h1>
      <p className="text-sm text-muted">Follow every pickup through to delivery</p>
      {!orders.length ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-center">
          <p className="text-muted">No orders yet — book a pickup when you’re ready.</p>
          <Button asChild className="mt-3">
            <Link href="/app/book/">Book a pickup</Link>
          </Button>
        </div>
      ) : (
        <ul className="space-y-2">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/app/orders/detail/?id=${order.id}`}
                className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-water/30 text-foreground">
                  <Package className="h-5 w-5" />
                </span>
                <div className="flex-1">
                  <p className="font-bold">{order.order_number}</p>
                  <p className="text-sm text-muted">{order.status.replace(/_/g, " ")}</p>
                  <p className="font-semibold text-copper">
                    {order.totals_label || `₹${Number(order.total_amount).toFixed(2)}`}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
