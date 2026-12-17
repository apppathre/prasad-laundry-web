"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ClipboardList, LogOut, MapPin, Navigation, Phone, RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { riderApi } from "@/lib/api";
import { getCurrentPosition, isNativeApp, keepAwake, registerPushNotifications } from "@/lib/native";
import { enqueueLocation, enqueueStatus, flushQueue, queueLength } from "@/lib/offlineQueue";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type Task = {
  id: number;
  type: string;
  status: string;
  order_number: string;
  customer?: string;
  phone?: string;
  total_amount?: number;
  payment_status?: string;
  address?: { address_line?: string; city?: string };
  maps_url?: string;
  approx_quantity?: string;
};

const PICKUP_NEXT: Record<string, { label: string; status: string }> = {
  RIDER_ASSIGNED: { label: "Start pickup", status: "OUT_FOR_PICKUP" },
  OUT_FOR_PICKUP: { label: "Mark picked up", status: "PICKED_UP" },
};

const DELIVERY_NEXT: Record<string, { label: string; status: string }> = {
  PACKED_AND_INVOICED: { label: "Out for delivery", status: "OUT_FOR_DELIVERY" },
  OUT_FOR_DELIVERY: { label: "Mark delivered", status: "DELIVERED" },
};

export default function RiderPage() {
  return (
    <Suspense
      fallback={
        <div className="sw-gradient mx-auto min-h-dvh max-w-md p-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="mt-3 h-36 w-full" />
        </div>
      }
    >
      <RiderPageInner />
    </Suspense>
  );
}

function RiderPageInner() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const highlightId = searchParams.get("order");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [payTask, setPayTask] = useState<Task | null>(null);
  const [shareLocation, setShareLocation] = useState(true);
  const [lastPing, setLastPing] = useState<string>("");
  const [nativeHint, setNativeHint] = useState("");
  const [pendingOffline, setPendingOffline] = useState(0);
  const pingTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    setError("");
    try {
      setTasks(await riderApi.fetchRunSheet());
      setPendingOffline(queueLength());
    } catch {
      setError("Couldn’t load today’s tasks. Pull to refresh or try again.");
      setPendingOffline(queueLength());
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const syncOffline = useCallback(async () => {
    const result = await flushQueue({
      orderStatus: (orderId, status) => riderApi.updateOrderStatus(orderId, status),
      location: (body) => riderApi.pingLocation(body),
    });
    setPendingOffline(result.remaining);
    if (result.flushed > 0) await load(true);
  }, [load]);

  useEffect(() => {
    void load().then(() => syncOffline());
  }, [load, syncOffline]);

  useEffect(() => {
    const onOnline = () => {
      void syncOffline();
    };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [syncOffline]);

  // Register FCM + open target order when notification is tapped
  useEffect(() => {
    if (!user) return;
    setNativeHint(isNativeApp() ? "Android shell · push ready" : "Web / PWA mode");
    void registerPushNotifications(
      async (token) => {
        try {
          await riderApi.registerDevice(token, "android");
        } catch {
          /* ignore */
        }
      },
      (payload) => {
        const path = payload.path || "/rider/";
        const q = payload.order_id ? `?order=${payload.order_id}` : "";
        router.replace(`${path}${q}`);
        void load(true);
      },
    );
  }, [user, router, load]);

  const pingOnce = useCallback(async (orderId?: number | null) => {
    const point = await getCurrentPosition();
    if (!point) return;
    const body = {
      lat: point.lat,
      lng: point.lng,
      accuracy: point.accuracy,
      order_id: orderId ?? null,
      recorded_at: point.recorded_at,
    };
    try {
      await riderApi.pingLocation(body);
      setLastPing(new Date().toLocaleTimeString());
    } catch {
      enqueueLocation(body);
      setPendingOffline(queueLength());
    }
  }, []);

  // Share GPS every 20s while rider has active tasks and sharing is on
  useEffect(() => {
    const active = shareLocation && tasks.length > 0;
    void keepAwake(active && isNativeApp());

    if (pingTimer.current) {
      clearInterval(pingTimer.current);
      pingTimer.current = null;
    }
    if (!active) return;

    void pingOnce(tasks[0]?.id ?? null);
    pingTimer.current = setInterval(() => {
      void pingOnce(tasks[0]?.id ?? null);
    }, 20000);

    return () => {
      if (pingTimer.current) clearInterval(pingTimer.current);
      void keepAwake(false);
    };
  }, [shareLocation, tasks, pingOnce]);

  const pickups = tasks.filter((t) => t.type === "PICKUP");
  const deliveries = tasks.filter((t) => t.type === "DELIVERY");

  async function advance(task: Task) {
    const next = task.type === "PICKUP" ? PICKUP_NEXT[task.status] : DELIVERY_NEXT[task.status];
    if (!next) return;
    try {
      await riderApi.updateOrderStatus(task.id, next.status);
      await load(true);
    } catch {
      enqueueStatus(task.id, next.status);
      setPendingOffline(queueLength());
      setError("You’re offline — status saved and will sync when you’re back online.");
    }
  }

  return (
    <div className="sw-gradient mx-auto min-h-dvh max-w-md">
      <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-white/10 bg-navy/95 px-3 py-2.5 text-white shadow-soft backdrop-blur-md sm:px-4">
        <div className="min-w-0">
          <BrandLogo force="dark" className="h-9 max-w-[160px] rounded-lg" />
          <p className="mt-0.5 truncate text-[11px] text-white/60 sm:text-xs">
            Today&apos;s run · {user?.name}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle compact className="min-h-10 min-w-10 border-white/20 bg-white/10 text-white hover:bg-white/15" />
          <Button
            variant="ghost"
            size="icon"
            className="min-h-10 min-w-10 border border-white/25 text-white hover:bg-white/10"
            aria-label="Sign out"
            onClick={async () => {
              await logout();
              router.replace("/login/");
            }}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <main className="space-y-4 p-4">
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" disabled={refreshing} onClick={() => load(true)}>
                <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
                {refreshing ? "Refreshing…" : "Refresh"}
              </Button>
              <Button
                variant={shareLocation ? "success" : "secondary"}
                onClick={() => setShareLocation((v) => !v)}
              >
                <Navigation className="h-4 w-4" />
                {shareLocation ? "Location on" : "Location off"}
              </Button>
            </div>
            <p className="text-xs text-muted">
              {nativeHint}
              {lastPing ? ` · Last GPS ${lastPing}` : ""}
              {shareLocation && tasks.length > 0 ? " · Sharing while on a run (~20s)" : ""}
              {pendingOffline > 0 ? ` · ${pendingOffline} queued offline` : ""}
            </p>
            {pendingOffline > 0 && (
              <Button variant="secondary" size="sm" onClick={() => syncOffline()}>
                Sync queued actions
              </Button>
            )}
            {error && <p className="text-sm text-danger">{error}</p>}
            {!tasks.length ? (
              <Card>
                <CardContent className="space-y-3 p-6 text-center">
                  <ClipboardList className="mx-auto h-10 w-10 text-muted" />
                  <p className="text-muted">Nothing assigned right now. Check back soon.</p>
                </CardContent>
              </Card>
            ) : (
              <>
                {pickups.length > 0 && (
                  <Section title={`Pickups (${pickups.length})`}>
                    {pickups.map((t) => (
                      <TaskCard
                        key={t.id}
                        task={t}
                        highlight={highlightId === String(t.id)}
                        onAdvance={() => advance(t)}
                        onPay={() => setPayTask(t)}
                      />
                    ))}
                  </Section>
                )}
                {deliveries.length > 0 && (
                  <Section title={`Deliveries (${deliveries.length})`}>
                    {deliveries.map((t) => (
                      <TaskCard
                        key={t.id}
                        task={t}
                        highlight={highlightId === String(t.id)}
                        onAdvance={() => advance(t)}
                        onPay={() => setPayTask(t)}
                      />
                    ))}
                  </Section>
                )}
              </>
            )}
          </>
        )}
      </main>

      <PaymentDialog
        task={payTask}
        onClose={() => setPayTask(null)}
        onSuccess={() => {
          setPayTask(null);
          load(true);
        }}
      />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-xs font-bold uppercase tracking-wide text-muted">{title}</h2>
      {children}
    </section>
  );
}

function TaskCard({
  task,
  onAdvance,
  onPay,
  highlight,
}: {
  task: Task;
  onAdvance: () => void;
  onPay: () => void;
  highlight?: boolean;
}) {
  const isPickup = task.type === "PICKUP";
  const next = isPickup ? PICKUP_NEXT[task.status] : DELIVERY_NEXT[task.status];
  const needsPayment = !isPickup && task.payment_status !== "paid" && Number(task.total_amount) > 0;

  return (
    <Card
      className={cn(
        "border-l-4",
        isPickup ? "border-l-emerald-600" : "border-l-blue-600",
        highlight && "ring-2 ring-copper shadow-float",
      )}
    >
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Badge variant={isPickup ? "success" : "info"}>{task.type}</Badge>
            <p className="mt-1 font-bold">{task.order_number}</p>
            <p className="text-sm text-muted">{task.customer || "Customer"}</p>
          </div>
          <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-muted">
            {task.status.replace(/_/g, " ")}
          </span>
        </div>
        <p className="flex gap-2 text-sm text-muted">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
          {[task.address?.address_line, task.address?.city].filter(Boolean).join(", ") || "No address"}
        </p>
        <p className="text-lg font-bold">₹{Number(task.total_amount || 0).toFixed(2)}</p>
        <div className="grid grid-cols-2 gap-2">
          {task.phone ? (
            <Button asChild variant="secondary">
              <a href={`tel:${task.phone}`}>
                <Phone className="h-4 w-4" /> Call
              </a>
            </Button>
          ) : (
            <Button variant="secondary" disabled>
              No phone
            </Button>
          )}
          {task.maps_url ? (
            <Button asChild variant="info">
              <a href={task.maps_url} target="_blank" rel="noreferrer">
                Maps
              </a>
            </Button>
          ) : (
            <Button variant="secondary" disabled>
              No map
            </Button>
          )}
        </div>
        {next && (
          <Button className="w-full" variant={isPickup ? "success" : "info"} onClick={onAdvance}>
            {next.label}
          </Button>
        )}
        {needsPayment && (
          <Button className="w-full" onClick={onPay}>
            Collect payment
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function PaymentDialog({
  task,
  onClose,
  onSuccess,
}: {
  task: Task | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [method, setMethod] = useState("CASH");
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (task) setAmount(String(task.total_amount ?? ""));
  }, [task]);

  async function submit() {
    if (!task) return;
    setError("");
    setSubmitting(true);
    try {
      await riderApi.collectPayment(task.id, {
        payment_method: method,
        amount: Number(amount),
        transaction_reference: reference || undefined,
      });
      onSuccess();
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } };
      setError(ax.response?.data?.message || "Payment failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={!!task} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Collect payment · {task?.order_number}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          {["CASH", "UPI_QR", "BANK_TRANSFER"].map((m) => (
            <label key={m} className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 ${method === m ? "border-copper bg-copper/5" : "border-border"}`}>
              <input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} />
              <span className="text-sm font-semibold">{m.replace("_", " ")}</span>
            </label>
          ))}
          <div>
            <Label>Amount</Label>
            <Input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          {method !== "CASH" && (
            <div>
              <Label>Reference</Label>
              <Input value={reference} onChange={(e) => setReference(e.target.value)} />
            </div>
          )}
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button className="w-full" disabled={submitting} onClick={submit}>
            Confirm collection
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
