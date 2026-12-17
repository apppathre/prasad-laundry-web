"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

/** End-user friendly: only surface problems. Quiet when healthy. */
export default function SystemStatus() {
  const [status, setStatus] = useState<"checking" | "ok" | "down">("checking");

  useEffect(() => {
    api
      .get("/health")
      .then((res) => {
        const ok = !!res.data?.ok && !!res.data?.database?.connected;
        setStatus(ok ? "ok" : "down");
      })
      .catch(() => setStatus("down"));
  }, []);

  if (status === "ok" || status === "checking") return null;

  return (
    <p className="mt-4 border-t border-border pt-4 text-center text-sm text-danger">
      We can&apos;t reach the server right now. Please try again in a moment.
    </p>
  );
}
