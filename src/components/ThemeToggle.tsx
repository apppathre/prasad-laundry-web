"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type ThemeMode } from "@/context/ThemeContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const label: Record<ThemeMode, string> = {
  system: "Auto",
  light: "Light",
  dark: "Dark",
};

export default function ThemeToggle({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { mode, cycleMode, setMode } = useTheme();

  if (compact) {
    const Icon = mode === "dark" ? Moon : mode === "light" ? Sun : Monitor;
    return (
      <Button
        type="button"
        variant="secondary"
        size="icon"
        className={cn("shrink-0", className)}
        onClick={cycleMode}
        aria-label={`Theme: ${label[mode]}. Click to change.`}
        title={`Theme: ${label[mode]}`}
      >
        <Icon className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <div className={cn("inline-flex rounded-xl border border-border bg-card p-1", className)}>
      {(["system", "light", "dark"] as ThemeMode[]).map((m) => {
        const Icon = m === "system" ? Monitor : m === "light" ? Sun : Moon;
        const active = mode === m;
        return (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition",
              active ? "bg-copper text-white" : "text-muted hover:text-foreground",
            )}
            aria-pressed={active}
          >
            <Icon className="h-3.5 w-3.5" />
            {label[m]}
          </button>
        );
      })}
    </div>
  );
}
