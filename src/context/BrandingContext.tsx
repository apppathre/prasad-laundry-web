"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api } from "@/lib/api";

export type BrandAssets = {
  logoLight: string;
  logoDark: string;
  favicon: string;
};

const DEFAULTS: BrandAssets = {
  logoLight: "/logo-light.png",
  logoDark: "/logo-dark.png",
  favicon: "/favicon.ico",
};

type BrandingContextValue = BrandAssets & {
  loading: boolean;
  refreshBranding: () => Promise<void>;
};

const BrandingContext = createContext<BrandingContextValue | null>(null);

function pickUrl(value: unknown, fallback: string) {
  if (typeof value === "string" && value.trim()) return value.trim();
  return fallback;
}

export function BrandingProvider({ children }: { children: ReactNode }) {
  const [assets, setAssets] = useState<BrandAssets>(DEFAULTS);
  const [loading, setLoading] = useState(true);

  const refreshBranding = useCallback(async () => {
    try {
      const { data } = await api.get("/settings/public");
      const brand = data?.brand ?? {};
      setAssets({
        logoLight: pickUrl(brand.logo_light, DEFAULTS.logoLight),
        logoDark: pickUrl(brand.logo_dark, DEFAULTS.logoDark),
        favicon: pickUrl(brand.favicon, DEFAULTS.favicon),
      });
    } catch {
      setAssets(DEFAULTS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBranding();
  }, [refreshBranding]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const href = assets.favicon || DEFAULTS.favicon;
    let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = href;
    link.type = href.endsWith(".svg")
      ? "image/svg+xml"
      : href.endsWith(".png")
        ? "image/png"
        : href.endsWith(".webp")
          ? "image/webp"
          : "image/x-icon";

    let apple = document.querySelector<HTMLLinkElement>("link[rel='apple-touch-icon']");
    if (!apple) {
      apple = document.createElement("link");
      apple.rel = "apple-touch-icon";
      document.head.appendChild(apple);
    }
    apple.href = assets.logoLight || href;
  }, [assets.favicon, assets.logoLight]);

  const value = useMemo(
    () => ({
      ...assets,
      loading,
      refreshBranding,
    }),
    [assets, loading, refreshBranding],
  );

  return <BrandingContext.Provider value={value}>{children}</BrandingContext.Provider>;
}

export function useBranding() {
  const ctx = useContext(BrandingContext);
  if (!ctx) throw new Error("useBranding must be used within BrandingProvider");
  return ctx;
}
