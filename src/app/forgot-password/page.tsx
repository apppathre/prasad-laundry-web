"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2, Mail } from "lucide-react";
import { api } from "@/lib/api";
import AuthShell from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function sendCode(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMsg("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/auth/forgot-password", { email: email.trim() });
      setMsg(data.message || "If that email is registered, a reset code has been sent.");
      if (data.dev_code) {
        setCode(String(data.dev_code));
        setMsg(`${data.message} (Local code: ${data.dev_code})`);
      }
      setStep("reset");
    } catch {
      setError("Couldn’t send a reset code. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function resetPassword(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMsg("");
    if (password !== passwordConfirmation) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post("/auth/reset-password", {
        email: email.trim(),
        code: code.trim(),
        password,
        password_confirmation: passwordConfirmation,
      });
      setMsg(data.message || "Password updated. You can sign in now.");
      setTimeout(() => router.replace("/login/"), 900);
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } };
      const first = ax.response?.data?.errors && Object.values(ax.response.data.errors).flat()[0];
      setError(
        first ||
          ax.response?.data?.message ||
          "Couldn’t reset the password. Check the code and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title={step === "email" ? "Forgot password" : "Enter reset code"}
      subtitle={
        step === "email"
          ? "We’ll email a 6-digit code to reset your password."
          : "Enter the code from your email and choose a new password."
      }
      imageSrc="/landing/care.jpg"
      imageAlt="Professional garment care"
      footer={
        <p className="text-center text-sm">
          <Link href="/login/" className="inline-flex items-center gap-1 font-semibold text-copper hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to sign in
          </Link>
        </p>
      }
    >
      {step === "email" ? (
        <form className="space-y-3.5" onSubmit={sendCode}>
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
          {error && <p className="text-sm text-danger">{error}</p>}
          {msg && <p className="text-sm text-success">{msg}</p>}
          <Button type="submit" size="lg" disabled={submitting}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            Send reset code
          </Button>
        </form>
      ) : (
        <form className="space-y-3.5" onSubmit={resetPassword}>
          <div>
            <Label htmlFor="email2">Email</Label>
            <Input id="email2" type="email" value={email} readOnly className="bg-background/60" />
          </div>
          <div>
            <Label htmlFor="code">6-digit code</Label>
            <Input
              id="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              required
            />
          </div>
          <div>
            <Label htmlFor="password">New password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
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
          <div>
            <Label htmlFor="password_confirmation">Confirm password</Label>
            <Input
              id="password_confirmation"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              minLength={6}
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          {msg && <p className="text-sm text-success">{msg}</p>}
          <Button type="submit" size="lg" disabled={submitting}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
            Update password
          </Button>
          <button
            type="button"
            className="w-full text-center text-sm font-semibold text-copper hover:underline"
            onClick={() => {
              setStep("email");
              setError("");
              setMsg("");
            }}
          >
            Resend code
          </button>
        </form>
      )}
    </AuthShell>
  );
}
