"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";
import { adminApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type Health = {
  ok: boolean;
  env?: string;
  laravel?: string;
  php?: string;
  app_url?: string;
  app_key_ok?: boolean;
  database?: {
    connected?: boolean;
    driver?: string;
    error?: string | null;
  };
  migrations?: {
    ran_count?: number;
    pending_count?: number;
    pending?: string[];
    needs_update?: boolean;
  };
  storage?: {
    link_exists?: boolean;
    uploads_writable?: boolean;
    installed_lock?: boolean;
  };
  time?: string;
};

export default function AdminServerHealthPage() {
  const [health, setHealth] = useState<Health | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [output, setOutput] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await adminApi.serverHealth();
      setHealth(data);
    } catch {
      setHealth(null);
      setError("Couldn’t load server health. Check API login / CORS.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function applyUpdates() {
    if (!confirm) {
      setError("Tick the confirmation box first.");
      return;
    }
    setBusy(true);
    setMsg("");
    setError("");
    setOutput("");
    try {
      const res = await adminApi.applyMigrations();
      setMsg(res.message || "Done.");
      setOutput(res.output || "");
      setHealth(res.health || null);
      setConfirm(false);
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string; health?: Health } } };
      setError(ax.response?.data?.message || "Migration failed.");
      if (ax.response?.data?.health) setHealth(ax.response.data.health);
    } finally {
      setBusy(false);
    }
  }

  if (loading && !health) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const pending = health?.migrations?.pending_count ?? 0;
  const needsUpdate = !!health?.migrations?.needs_update;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Server health</h1>
          <p className="text-sm text-muted">
            API status and safe table updates after deploys (no data wipe)
          </p>
        </div>
        <Button variant="secondary" disabled={loading || busy} onClick={() => load()}>
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}
      {msg && <p className="text-sm text-success">{msg}</p>}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Stat
          label="Overall"
          ok={!!health?.ok}
          value={health?.ok ? "Healthy" : "Needs attention"}
        />
        <Stat
          label="Database"
          ok={!!health?.database?.connected}
          value={
            health?.database?.connected
              ? `Connected · ${health.database.driver}`
              : health?.database?.error || "Disconnected"
          }
        />
        <Stat
          label="Schema"
          ok={!needsUpdate}
          value={needsUpdate ? `${pending} pending update(s)` : "Up to date"}
        />
      </div>

      <Card>
        <CardContent className="space-y-2 p-4 sm:p-5">
          <h2 className="font-bold">Runtime</h2>
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <Row k="PHP" v={health?.php} />
            <Row k="Laravel" v={health?.laravel} />
            <Row k="Environment" v={health?.env} />
            <Row k="APP_URL" v={health?.app_url} />
            <Row k="APP_KEY" v={health?.app_key_ok ? "OK" : "Missing / invalid"} bad={!health?.app_key_ok} />
            <Row k="Checked at" v={health?.time ? new Date(health.time).toLocaleString() : "—"} />
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-2 p-4 sm:p-5">
          <h2 className="font-bold">Storage</h2>
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <Row k="public/storage link" v={health?.storage?.link_exists ? "Yes" : "No"} bad={!health?.storage?.link_exists} />
            <Row k="Uploads writable" v={health?.storage?.uploads_writable ? "Yes" : "No"} bad={!health?.storage?.uploads_writable} />
            <Row k="Install lock" v={health?.storage?.installed_lock ? "Present" : "Absent"} />
            <Row k="Migrations ran" v={String(health?.migrations?.ran_count ?? 0)} />
          </dl>
        </CardContent>
      </Card>

      <Card className={cn(needsUpdate && "border-copper/40")}>
        <CardContent className="space-y-3 p-4 sm:p-5">
          <div className="flex items-start gap-2">
            {needsUpdate ? (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-copper" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            )}
            <div>
              <h2 className="font-bold">Table updates</h2>
              <p className="text-sm text-muted">
                After you deploy new API code, pending migrations show here. This only runs{" "}
                <code className="text-xs">migrate --force</code> — it never drops tables or reseeds users.
              </p>
            </div>
          </div>

          {needsUpdate ? (
            <ul className="max-h-40 overflow-auto rounded-xl border border-border bg-background/50 p-3 text-xs font-mono text-muted">
              {(health?.migrations?.pending || []).map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-success">No pending migrations.</p>
          )}

          {needsUpdate && (
            <>
              <label className="flex items-start gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={confirm}
                  onChange={(e) => setConfirm(e.target.checked)}
                />
                I understand this will update the live database schema (safe migrate only).
              </label>
              <Button disabled={busy || !confirm} onClick={() => applyUpdates()}>
                <Activity className="h-4 w-4" />
                {busy ? "Applying…" : `Apply ${pending} pending update(s)`}
              </Button>
            </>
          )}

          {output && (
            <pre className="max-h-48 overflow-auto rounded-xl bg-navy p-3 text-xs text-white/90">{output}</pre>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
        <p className={cn("mt-1 text-sm font-semibold", ok ? "text-success" : "text-danger")}>{value}</p>
      </CardContent>
    </Card>
  );
}

function Row({ k, v, bad }: { k: string; v?: string | null; bad?: boolean }) {
  return (
    <div className="flex justify-between gap-3 border-b border-border/60 py-1.5 last:border-0">
      <dt className="text-muted">{k}</dt>
      <dd className={cn("text-right font-medium", bad && "text-danger")}>{v || "—"}</dd>
    </div>
  );
}
