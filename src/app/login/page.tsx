"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getRememberPreference } from "@/lib/authStorage";
import { roleHome } from "@/lib/roleHome";
import AuthShell from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SystemStatus from "@/components/SystemStatus";

export default function LoginPage() {
  const { login, isAuthenticated, user, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setRemember(getRememberPreference());
  }, []);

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
      const next = await login(email.trim(), password, remember);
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
    <AuthShell
      title="Sign in"
      subtitle="Enter your email and password to continue"
      imageSrc="/landing/hero.jpg"
      footer={
        <p className="text-center text-sm text-muted">
          New client?{" "}
          <Link href="/register/" className="font-semibold text-copper hover:underline">
            Create account
          </Link>
        </p>
      }
    >
      <form className="space-y-3.5" onSubmit={onSubmit}>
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
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <Label htmlFor="password" className="mb-0">
              Password
            </Label>
            <Link href="/forgot-password/" className="text-xs font-semibold text-copper hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="pr-11"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-foreground"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-border accent-copper"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          Remember me
        </label>
        {error && <p className="text-sm text-danger">{error}</p>}
        <Button type="submit" size="lg" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
          Sign in
        </Button>
      </form>
      <SystemStatus />
    </AuthShell>
  );
}
