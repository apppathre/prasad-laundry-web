"use client";

import RequireRole from "@/components/RequireRole";

export default function RiderLayout({ children }: { children: React.ReactNode }) {
  return <RequireRole roles={["rider"]}>{children}</RequireRole>;
}
