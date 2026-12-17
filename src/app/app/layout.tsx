"use client";

import RequireRole from "@/components/RequireRole";
import BottomNav from "@/components/client/BottomNav";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireRole roles={["client"]}>
      <div className="sw-gradient mx-auto min-h-dvh max-w-md pb-[7.5rem]">
        {children}
        <BottomNav />
      </div>
    </RequireRole>
  );
}
