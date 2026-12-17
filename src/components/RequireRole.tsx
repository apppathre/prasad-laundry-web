"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { isAdminRole, roleHome } from "@/lib/roleHome";
import { Skeleton } from "@/components/ui/skeleton";

export default function RequireRole({
  roles,
  children,
}: {
  roles: string[];
  children: React.ReactNode;
}) {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated || !user) {
      router.replace("/login/");
      return;
    }
    const allowed =
      roles.includes(user.role) || (roles.includes("admin") && isAdminRole(user.role));
    if (!allowed) router.replace(`${roleHome(user.role)}/`);
  }, [loading, isAuthenticated, user, roles, router]);

  if (loading || !user) {
    return (
      <div className="mx-auto max-w-md space-y-3 p-6">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  const allowed =
    roles.includes(user.role) || (roles.includes("admin") && isAdminRole(user.role));
  if (!allowed) return null;

  return <>{children}</>;
}
