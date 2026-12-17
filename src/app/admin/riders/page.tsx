"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, MapPin, RefreshCw } from "lucide-react";
import { adminApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type RiderLoc = {
  rider_id: number;
  rider_name?: string;
  phone?: string | null;
  lat: number;
  lng: number;
  accuracy?: number | null;
  recorded_at?: string;
  order_id?: number | null;
};

function mapsUrl(lat: number, lng: number) {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

function ageLabel(iso?: string) {
  if (!iso) return "—";
  const ms = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(ms) || ms < 0) return new Date(iso).toLocaleString();
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(iso).toLocaleString();
}

export default function AdminRidersPage() {
  const [locations, setLocations] = useState<RiderLoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState("");

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    setError("");
    try {
      const res = await adminApi.riderLocations();
      setLocations(res.data || []);
      setUpdatedAt(new Date().toLocaleTimeString());
    } catch {
      setError("Couldn’t load rider locations.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(true), 30000);
    return () => clearInterval(timer);
  }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Rider locations</h1>
          <p className="text-sm text-muted">
            Latest GPS from the Android/PWA run sheet
            {updatedAt ? ` · refreshed ${updatedAt}` : ""}
          </p>
        </div>
        <Button variant="secondary" disabled={refreshing} onClick={() => load(true)}>
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
      ) : locations.length === 0 ? (
        <Card>
          <CardContent className="space-y-2 p-6 text-sm text-muted">
            <p>No GPS pings yet.</p>
            <p>
              When a rider opens the run sheet with location sharing on, their last point appears here
              (and on the dashboard).
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((loc) => (
            <Card key={loc.rider_id}>
              <CardContent className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{loc.rider_name || `Rider #${loc.rider_id}`}</p>
                    {loc.phone && <p className="text-xs text-muted">{loc.phone}</p>}
                  </div>
                  <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-muted dark:bg-white/10">
                    {ageLabel(loc.recorded_at)}
                  </span>
                </div>
                <p className="flex items-center gap-1.5 text-sm text-muted">
                  <MapPin className="h-4 w-4 shrink-0 text-copper" />
                  {Number(loc.lat).toFixed(5)}, {Number(loc.lng).toFixed(5)}
                  {loc.accuracy != null ? ` · ±${Math.round(Number(loc.accuracy))}m` : ""}
                </p>
                {loc.order_id != null && (
                  <p className="text-xs text-muted">Linked order #{loc.order_id}</p>
                )}
                <a
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-copper hover:underline"
                  href={mapsUrl(Number(loc.lat), Number(loc.lng))}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
