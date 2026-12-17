"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Circle } from "lucide-react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const TIMELINE = [
  "ORDER_PLACED",
  "RIDER_ASSIGNED",
  "OUT_FOR_PICKUP",
  "PICKED_UP",
  "RECEIVED_AT_FACILITY",
  "IN_PROCESSING",
  "PACKED_AND_INVOICED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

function DetailInner() {
  const search = useSearchParams();
  const id = search.get("id");
  const [order, setOrder] = useState<{
    order_number: string;
    status: string;
    total_amount: number;
    booking_mode?: string;
    payment_mode?: string;
  } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setError("Missing order id.");
      setLoading(false);
      return;
    }
    api
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data))
      .catch(() => setError("Order not found."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-3 p-4">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const idx = order ? Math.max(0, TIMELINE.indexOf(order.status)) : 0;

  return (
    <div className="space-y-4 p-4">
      <Link href="/app/orders/" className="inline-flex items-center gap-1 text-sm font-semibold text-muted">
        <ArrowLeft className="h-4 w-4" /> Orders
      </Link>
      {error && <p className="text-danger">{error}</p>}
      {order && (
        <>
          <Card>
            <CardContent className="space-y-2 p-5">
              <p className="text-lg font-bold">{order.order_number}</p>
              <Badge>{order.status.replace(/_/g, " ")}</Badge>
              <p className="text-2xl font-extrabold text-copper">₹{Number(order.total_amount).toFixed(2)}</p>
              <p className="text-sm text-muted">
                {order.booking_mode} · {order.payment_mode}
              </p>
            </CardContent>
          </Card>
          <h2 className="text-sm font-bold uppercase tracking-wide text-muted">Status</h2>
          <Card>
            <CardContent className="space-y-3 p-5">
              {TIMELINE.map((step, i) => {
                const done = i <= idx;
                return (
                  <div key={step} className="flex items-center gap-3">
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-copper" />
                    ) : (
                      <Circle className="h-4 w-4 text-border" />
                    )}
                    <span className={done ? "font-semibold" : "text-muted"}>
                      {step.replace(/_/g, " ")}
                    </span>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

export default function OrderDetailPage() {
  return (
    <Suspense fallback={<div className="p-4"><Skeleton className="h-40 w-full" /></div>}>
      <DetailInner />
    </Suspense>
  );
}
