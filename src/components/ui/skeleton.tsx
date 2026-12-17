import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-gradient-to-r from-border via-card to-border bg-[length:200%_100%] dark:from-white/10 dark:via-white/5 dark:to-white/10",
        className,
      )}
      {...props}
    />
  );
}
