"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { roleHome } from "@/lib/roleHome";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SystemStatus from "@/components/SystemStatus";

export default function LoginPage() {
  const { login, isAuthenticated, user, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && isAuthenticated && user) {
      router.replace(`${roleHome(user.role)}/`);
    }
  }, [loading, isAuthenticated, user, router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const next = await login(email.trim(), password);
      router.replace(`${roleHome(next.role)}/`);
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string; errors?: { email?: string[] } } } };
      setError(
        ax.response?.data?.message ||
          ax.response?.data?.errors?.email?.[0] ||
          "Email or password looks wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="sw-gradient flex min-h-dvh items-center justify-center p-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle compact />
      </div>
      <div className="w-full max-w-md space-y-4">
        <div className="space-y-2 text-center">
          <BrandLogo className="mx-auto h-[4.5rem] max-w-[280px]" />
          <p className="text-sm text-muted">Clean clothes, doorstep pickup</p>
        </div>

        <Card className="shadow-float border-border/80">
          <CardHeader className="space-y-1 pb-3">
            <CardTitle className="font-display text-xl">Sign in</CardTitle>
            <CardDescription>One login — we open the right workspace for you</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex flex-wrap justify-center gap-2 text-[11px] font-semibold">
              <span className="rounded-full border border-border bg-background/80 px-2.5 py-1 text-muted shadow-sm">
                Client app
              </span>
              <span className="rounded-full border border-border bg-background/80 px-2.5 py-1 text-muted shadow-sm">
                Rider run sheet
              </span>
              <span className="rounded-full border border-copper/30 bg-copper/10 px-2.5 py-1 text-copper shadow-sm">
                Admin console
              </span>
            </div>
            <form className="space-y-3" onSubmit={onSubmit}>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              {error && <p className="text-sm text-danger">{error}</p>}
              <Button type="submit" size="lg" disabled={submitting}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                Sign in
              </Button>
            </form>
            <p className="mt-4 text-center text-sm text-muted">
              New client?{" "}
              <Link href="/register/" className="font-semibold text-copper">
                Create account
              </Link>
            </p>
            <SystemStatus />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
