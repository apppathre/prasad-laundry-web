"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, Layers, ListChecks, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export default function BookPage() {
  const router = useRouter();
  const { lines, lineCount, clear } = useCart();
  const [mode, setMode] = useState<"direct" | "itemized">("direct");
  const [addresses, setAddresses] = useState<Array<{ id: number; label?: string; address_line: string; is_default?: boolean }>>([]);
  const [loadingAddr, setLoadingAddr] = useState(true);
  const [form, setForm] = useState({
    address_id: "",
    pickup_slot: "",
    care_instructions: "",
    approx_quantity: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get("/addresses")
      .then((res) => {
        const list = res.data || [];
        setAddresses(list);
        const def = list.find((a: { is_default?: boolean }) => a.is_default) || list[0];
        if (def) setForm((f) => ({ ...f, address_id: String(def.id) }));
      })
      .catch(() => setAddresses([]))
      .finally(() => setLoadingAddr(false));
  }, []);

  async function submitDirect(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/orders", {
        booking_mode: "direct",
        address_id: Number(form.address_id),
        pickup_slot: form.pickup_slot || null,
        care_instructions: form.care_instructions || null,
        approx_quantity: form.approx_quantity || null,
        payment_mode: "COD",
      });
      setSuccess("Pickup booked — taking you to the order…");
      setTimeout(() => router.push(`/app/orders/detail/?id=${data.order.id}`), 600);
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } };
      setError(ax.response?.data?.message || "We couldn’t schedule that pickup. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function submitItemized(e: FormEvent) {
    e.preventDefault();
    if (!lineCount) {
      setError("Add a few items from the list first.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/orders", {
        booking_mode: "itemized",
        address_id: Number(form.address_id),
        pickup_slot: form.pickup_slot || null,
        care_instructions: form.care_instructions || null,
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
      setError(ax.response?.data?.message || "We couldn’t place that order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4 p-4">
      <h1 className="text-xl font-bold">Book a pickup</h1>
      <p className="text-sm text-muted">Choose how you’d like to send your clothes</p>
      <div className="flex gap-2 rounded-2xl border border-border bg-card p-1.5">
        <button
          type="button"
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold ${mode === "direct" ? "bg-copper text-white" : "text-muted"}`}
          onClick={() => setMode("direct")}
        >
          <Layers className="h-4 w-4" /> Quick bag
        </button>
        <button
          type="button"
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold ${mode === "itemized" ? "bg-copper text-white" : "text-muted"}`}
          onClick={() => setMode("itemized")}
        >
          <ListChecks className="h-4 w-4" /> By item
        </button>
      </div>

      {mode === "itemized" && (
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-sm">
            {lineCount > 0 ? `${lineCount} item${lineCount === 1 ? "" : "s"} ready to book` : "Your list is empty — add items to continue."}
          </p>
          <Button asChild variant="secondary" className="mt-3">
            <Link href="/app/catalog/">Browse items</Link>
          </Button>
        </div>
      )}

      <form className="space-y-3" onSubmit={mode === "direct" ? submitDirect : submitItemized}>
        <div>
          <Label>Pickup address</Label>
          {loadingAddr ? (
            <Skeleton className="h-11 w-full" />
          ) : (
            <select
              className="flex h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
              value={form.address_id}
              onChange={(e) => setForm({ ...form, address_id: e.target.value })}
              required
            >
              <option value="">Choose an address</option>
              {addresses.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label || "Home"} — {a.address_line}
                </option>
              ))}
            </select>
          )}
          <Link href="/app/profile/" className="mt-1 inline-block text-sm font-semibold text-copper">
            Add or edit addresses
          </Link>
        </div>
        <div>
          <Label>Preferred pickup time</Label>
          <Input type="datetime-local" value={form.pickup_slot} onChange={(e) => setForm({ ...form, pickup_slot: e.target.value })} />
        </div>
        <div>
          <Label>Special care notes (optional)</Label>
          <textarea
            className="min-h-20 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm"
            value={form.care_instructions}
            onChange={(e) => setForm({ ...form, care_instructions: e.target.value })}
            placeholder="e.g. gentle wash for silk, no starch"
          />
        </div>
        {mode === "direct" && (
          <div>
            <Label>About how much laundry?</Label>
            <Input value={form.approx_quantity} onChange={(e) => setForm({ ...form, approx_quantity: e.target.value })} placeholder="e.g. 8 shirts, 2 bags" />
          </div>
        )}
        {error && <p className="text-sm text-danger">{error}</p>}
        {success && <p className="text-sm text-success">{success}</p>}
        <Button type="submit" size="lg" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Calendar className="h-4 w-4" />}
          {mode === "direct" ? "Confirm pickup" : "Place order"}
        </Button>
      </form>
    </div>
  );
}
