"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { roleHome } from "@/lib/roleHome";
import { Skeleton } from "@/components/ui/skeleton";

export default function HomePage() {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) router.replace("/login/");
    else router.replace(`${roleHome(user?.role)}/`);
  }, [loading, isAuthenticated, user, router]);

  return (
    <div className="sw-gradient flex min-h-dvh items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-3">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  );
}
