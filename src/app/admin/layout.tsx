"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import RequireRole from "@/components/RequireRole";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";
import AdminNav from "@/components/admin/AdminNav";
import { useAuth } from "@/context/AuthContext";
import { roleLabel } from "@/lib/roleHome";
import { Button } from "@/components/ui/button";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const sidebar = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="mb-4 shrink-0 space-y-3 px-0.5">
        <BrandLogo force="dark" className="h-12 max-w-[200px] rounded-xl" />
        <div>
          <p className="text-sm font-semibold text-white">Admin console</p>
          <p className="text-xs text-white/50">Daily ops first · masters tucked away</p>
        </div>
      </div>

      <div className="mb-4 shrink-0 rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-2.5">
        <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
        <p className="text-xs capitalize text-white/50">{roleLabel(user?.role)}</p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-0.5">
        <AdminNav />
      </div>

      <div className="mt-4 shrink-0 space-y-3 border-t border-white/10 pt-4">
        <ThemeToggle className="w-full justify-between border-white/15 bg-white/5 [&_button]:text-white/70 [&_button[aria-pressed=true]]:bg-copper [&_button[aria-pressed=true]]:text-white" />
        <Button
          variant="secondary"
          className="w-full border-white/20 bg-white/10 text-white hover:bg-white/15"
          onClick={async () => {
            await logout();
            router.replace("/login/");
          }}
        >
          Sign out
        </Button>
      </div>
    </div>
  );

  return (
    <RequireRole roles={["admin"]}>
      <div className="min-h-dvh lg:grid lg:grid-cols-[280px_1fr]">
        <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-white/10 bg-navy/95 px-3 py-2.5 text-white shadow-soft backdrop-blur-md lg:hidden">
          <div className="min-w-0">
            <BrandLogo force="dark" className="h-9 max-w-[150px] rounded-lg" />
            <p className="truncate text-[11px] text-white/55">Admin</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="min-h-11 min-w-11 border border-white/20 text-white hover:bg-white/10"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </header>

        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <button
              type="button"
              className="sw-drawer-scrim absolute inset-0 bg-navy/55 backdrop-blur-[2px]"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
            />
            <aside className="sw-drawer-panel absolute inset-y-0 left-0 flex w-[min(19.5rem,92vw)] flex-col overflow-hidden bg-gradient-to-b from-navy via-navy to-slate-950 p-4 text-white shadow-drawer">
              <div className="mb-1 flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="min-h-11 min-w-11 text-white hover:bg-white/10"
                  aria-label="Close menu"
                  onClick={() => setMenuOpen(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              {sidebar}
            </aside>
          </div>
        )}

        <aside className="hidden border-r border-white/5 bg-gradient-to-b from-navy via-navy to-slate-950 p-4 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-hidden">
          {sidebar}
        </aside>

        <main className="sw-gradient min-w-0 p-3 sm:p-4 md:p-6">{children}</main>
      </div>
    </RequireRole>
  );
}
