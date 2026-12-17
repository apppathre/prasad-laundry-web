"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type Service = { id: number; name: string; code?: string };

export default function ClientHomePage() {
  const { user } = useAuth();
  const { lineCount, setSelectedServiceId } = useCart();
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/services")
      .then((res) => setServices(res.data?.data || res.data || []))
      .catch(() => setServices([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-3 p-4">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <BrandLogo className="h-11 max-w-[180px]" />
          <p className="mt-1 truncate text-sm font-semibold text-foreground">
            Hi, {user?.name?.split(" ")[0] || "there"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle compact />
          <Link
            href="/app/cart/"
            className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-2 text-sm font-semibold"
          >
            <ShoppingCart className="h-4 w-4 text-copper" />
            {lineCount}
          </Link>
        </div>
      </header>

      <Card className="overflow-hidden border-0 bg-gradient-to-br from-navy to-slate-800 text-white">
        <CardContent className="space-y-3 p-5">
          <p className="text-sm text-white/70">Fresh laundry, picked up from home</p>
          <h1 className="font-display text-xl font-bold">Book a pickup in a few taps</h1>
          <Button className="bg-copper hover:bg-copper-dark" onClick={() => router.push("/app/book/")}>
            <Sparkles className="h-4 w-4" /> Book pickup
          </Button>
        </CardContent>
      </Card>

      <h2 className="text-sm font-bold uppercase tracking-wide text-muted">Our services</h2>
      <div className="space-y-2">
        {services.map((s) => (
          <button
            key={s.id}
            type="button"
            className="flex w-full items-center justify-between rounded-2xl border border-border bg-card p-4 text-left shadow-sm"
            onClick={() => {
              setSelectedServiceId(s.id);
              router.push(`/app/catalog/?service=${s.id}`);
            }}
          >
            <span className="font-semibold">{s.name}</span>
            <span className="text-sm text-copper">View items</span>
          </button>
        ))}
      </div>
    </div>
  );
}
