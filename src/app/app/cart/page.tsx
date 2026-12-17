"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Minus, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export default function CartPage() {
  const router = useRouter();
  const { lines, updateQuantity, clear, lineCount } = useCart();
  const [addresses, setAddresses] = useState<Array<{ id: number; label?: string; address_line: string; is_default?: boolean }>>([]);
  const [addressId, setAddressId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/addresses")
      .then((res) => {
        const list = res.data || [];
        setAddresses(list);
        const def = list.find((a: { is_default?: boolean }) => a.is_default) || list[0];
        if (def) setAddressId(String(def.id));
      })
      .finally(() => setLoading(false));
  }, []);

  async function checkout(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/orders", {
        booking_mode: "itemized",
        address_id: Number(addressId),
        payment_mode: "COD",
        items: lines.map((l) => ({
          item_id: l.item_id,
          service_id: l.service_id,
          quantity: l.quantity,
        })),
      });
      clear();
      router.replace(`/app/orders/detail/?id=${data.order.id}`);
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } };
      setError(ax.response?.data?.message || "We couldn’t place your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!lineCount) {
    return (
      <div className="space-y-4 p-4 text-center">
        <h1 className="text-xl font-bold">Your cart is empty</h1>
        <p className="text-sm text-muted">Add items from the list, then come back to confirm.</p>
        <Button asChild>
          <Link href="/app/catalog/">Browse items</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4">
      <h1 className="text-xl font-bold">Your cart</h1>
      <ul className="space-y-2">
        {lines.map((l) => (
          <li key={`${l.item_id}-${l.service_id}`} className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{l.item?.name || `Item #${l.item_id}`}</p>
                <p className="text-sm text-muted">{l.service?.name}</p>
              </div>
              <button type="button" onClick={() => updateQuantity(l.item_id, l.service_id, 0)}>
                <Trash2 className="h-4 w-4 text-muted" />
              </button>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Button size="icon" variant="secondary" onClick={() => updateQuantity(l.item_id, l.service_id, l.quantity - 1)}>
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-8 text-center font-bold">{l.quantity}</span>
              <Button size="icon" variant="secondary" onClick={() => updateQuantity(l.item_id, l.service_id, l.quantity + 1)}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <form className="space-y-3" onSubmit={checkout}>
        <div>
          <Label>Pickup address</Label>
          {loading ? (
            <Skeleton className="h-11 w-full" />
          ) : (
            <select className="flex h-11 w-full rounded-xl border border-border bg-card px-3 text-sm" value={addressId} onChange={(e) => setAddressId(e.target.value)} required>
              {addresses.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label || "Home"} — {a.address_line}
                </option>
              ))}
            </select>
          )}
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <Button type="submit" size="lg" disabled={submitting}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Confirm order
        </Button>
      </form>
    </div>
  );
}
