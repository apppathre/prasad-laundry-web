"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Minus, Plus, ShoppingCart } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function CatalogInner() {
  const search = useSearchParams();
  const serviceParam = search.get("service");
  const router = useRouter();
  const { clientType } = useAuth();
  const { selectedServiceId, setSelectedServiceId, addLine, updateQuantity, lines, lineCount } = useCart();
  const serviceId = Number(serviceParam || selectedServiceId) || null;

  const [services, setServices] = useState<{ id: number; name: string }[]>([]);
  const [items, setItems] = useState<Array<{ id: number; name: string; category?: string; unit?: { name: string } }>>([]);
  const [rates, setRates] = useState<Array<{ item_id: number; service_id: number; base_price: number; base_price_label?: string }>>([]);
  const [loading, setLoading] = useState(true);

  const rateByItem = useMemo(() => {
    const map = new Map<number, (typeof rates)[0]>();
    rates.filter((r) => !serviceId || r.service_id === serviceId).forEach((r) => map.set(r.item_id, r));
    return map;
  }, [rates, serviceId]);

  useEffect(() => {
    if (serviceId) setSelectedServiceId(serviceId);
  }, [serviceId, setSelectedServiceId]);

  useEffect(() => {
    setLoading(true);
    const params = serviceId ? { service_id: serviceId } : {};
    Promise.all([
      api.get("/services"),
      api.get("/items", { params }),
      api.get("/rates", { params: { ...params, client_type: clientType } }),
    ])
      .then(([s, i, r]) => {
        setServices(s.data?.data || s.data || []);
        setItems(i.data?.data || i.data || []);
        setRates(r.data?.data || r.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [serviceId, clientType]);

  function qtyInCart(itemId: number) {
    const svc = serviceId || 0;
    return lines.find((l) => l.item_id === itemId && l.service_id === svc)?.quantity || 0;
  }

  function adjust(item: { id: number; name: string }, delta: number) {
    const svcId = serviceId || services[0]?.id;
    if (!svcId) return;
    const rate = rateByItem.get(item.id);
    const current = qtyInCart(item.id);
    const next = current + delta;
    if (current === 0 && delta > 0) {
      addLine({
        item_id: item.id,
        service_id: svcId,
        quantity: 1,
        item,
        service: services.find((s) => s.id === svcId),
        unitPrice: rate?.base_price ?? 0,
      });
    } else {
      updateQuantity(item.id, svcId, next);
    }
  }

  if (loading) {
    return (
      <div className="space-y-3 p-4">
        <Skeleton className="h-8 w-1/2" />
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  const active = services.find((s) => s.id === serviceId);

  return (
    <div className="p-4 pb-28">
      <button type="button" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-muted" onClick={() => router.back()}>
        <ArrowLeft className="h-4 w-4" /> Back
      </button>
      <h1 className="text-xl font-bold">{active?.name || "Item list"}</h1>
      <p className="mb-4 text-sm text-muted">Tap + to add pieces for your next order</p>

      {services.length > 1 && (
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
          {services.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => router.push(`/app/catalog/?service=${s.id}`)}
              className={`whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold ${s.id === serviceId ? "bg-copper text-white" : "border border-border bg-card text-muted"}`}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}

      <ul className="space-y-2">
        {items.map((item) => {
          const rate = rateByItem.get(item.id);
          const qty = qtyInCart(item.id);
          return (
            <li key={item.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="flex-1">
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-muted">
                  {item.category}
                  {item.unit?.name ? ` · per ${item.unit.name}` : ""}
                </p>
                <p className="mt-1 font-bold text-copper">
                  {rate ? rate.base_price_label || `₹${Number(rate.base_price).toFixed(2)}` : "N/A"}
                </p>
              </div>
              {rate ? (
                <div className="flex items-center gap-2">
                  {qty > 0 && (
                    <>
                      <Button size="icon" variant="secondary" onClick={() => adjust(item, -1)}>
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-6 text-center font-bold">{qty}</span>
                    </>
                  )}
                  <Button size="icon" onClick={() => adjust(item, 1)}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <span className="text-xs text-muted">N/A</span>
              )}
            </li>
          );
        })}
      </ul>

      {lineCount > 0 && (
        <div className="fixed bottom-[76px] left-1/2 w-full max-w-md -translate-x-1/2 px-4">
          <Button asChild size="lg">
            <Link href="/app/cart/">
              <ShoppingCart className="h-4 w-4" /> View cart ({lineCount})
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense fallback={<div className="p-4"><Skeleton className="h-40 w-full" /></div>}>
      <CatalogInner />
    </Suspense>
  );
}
