"use client";

import { useTheme } from "@/context/ThemeContext";
import { useBranding } from "@/context/BrandingContext";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  /** Prefer dark-on-light or light-on-dark asset regardless of page theme (e.g. navy header). */
  force?: "light" | "dark";
  alt?: string;
};

/**
 * App-wide brand mark.
 * Uses Admin → Settings uploads when set; otherwise packaged /logo-light.png and /logo-dark.png.
 * - light asset → navy wordmark for light backgrounds
 * - dark asset → white wordmark for dark backgrounds
 */
export default function BrandLogo({ className, force, alt = "SWACHHA Laundry" }: Props) {
  const { resolved } = useTheme();
  const { logoLight, logoDark } = useBranding();
  const variant = force ?? resolved;
  const src = variant === "dark" ? logoDark : logoLight;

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
