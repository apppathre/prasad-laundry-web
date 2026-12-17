"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { compareVersions, WEB_APP_VERSION } from "@/lib/appVersion";
import { getNativeAppVersion, isNativeApp } from "@/lib/native";
import { Button } from "@/components/ui/button";

type AppPolicy = {
  min_version: string;
  force_update: boolean;
  update_message: string;
  store_url?: string | null;
};

/**
 * Soft/hard update gate for native shell (and optional web).
 * Reads public settings.app from the API.
 */
export default function AppUpdateGate() {
  const [policy, setPolicy] = useState<AppPolicy | null>(null);
  const [version, setVersion] = useState(WEB_APP_VERSION);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    void (async () => {
      const v = await getNativeAppVersion();
      setVersion(v);
      try {
        const { data } = await api.get("/settings/public");
        if (data?.app) setPolicy(data.app as AppPolicy);
      } catch {
        /* ignore */
      }
    })();
  }, []);

  if (!policy) return null;

  const behind = compareVersions(version, policy.min_version) < 0;
  if (!behind || (dismissed && !policy.force_update)) return null;

  // Only hard-block native builds; web can dismiss soft prompts
  const hard = policy.force_update && isNativeApp();

  return (
    <div
      className={`fixed inset-x-0 z-[100] p-3 ${hard ? "bottom-0 top-0 flex items-end bg-navy/70 sm:items-center sm:justify-center" : "bottom-0"}`}
    >
      <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-card p-4 shadow-float">
        <p className="text-xs font-bold uppercase tracking-wide text-copper">Update available</p>
        <p className="mt-1 text-sm font-semibold">
          Installed {version} · Required {policy.min_version}
        </p>
        <p className="mt-1 text-sm text-muted">{policy.update_message}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {policy.store_url ? (
            <Button asChild size="sm">
              <a href={policy.store_url} target="_blank" rel="noreferrer">
                Update now
              </a>
            </Button>
          ) : (
            <p className="text-xs text-muted">Ask admin to set the Play Store URL in Settings.</p>
          )}
          {!hard && (
            <Button size="sm" variant="secondary" onClick={() => setDismissed(true)}>
              Later
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
