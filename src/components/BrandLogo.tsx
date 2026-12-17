"use client";

import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  /** Prefer dark-on-light or light-on-dark asset regardless of page theme (e.g. navy header). */
  force?: "light" | "dark";
  alt?: string;
};

/**
 * Uses split assets from the official dual logo sheet:
 * - logo-light.png → navy wordmark (for light backgrounds)
 * - logo-dark.png  → white wordmark (for dark backgrounds)
 * Never stretches/crops the mark; object-contain only.
 */
export default function BrandLogo({ className, force, alt = "SWACHHA Laundry" }: Props) {
  const { resolved } = useTheme();
  const variant = force ?? resolved;
  const src = variant === "dark" ? "/logo-dark.png" : "/logo-light.png";

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={cn("h-10 w-auto max-w-[240px] rounded-xl object-contain object-left select-none", className)}
      draggable={false}
    />
  );
}
