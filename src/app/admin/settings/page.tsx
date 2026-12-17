"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { adminApi, uploadMedia, type MediaPurpose } from "@/lib/api";
import { useBranding } from "@/context/BrandingContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

const SITE_FIELDS: Array<{ key: string; label: string; multiline?: boolean }> = [
  { key: "site_hero_title", label: "Hero title" },
  { key: "site_hero_subtitle", label: "Hero subtitle", multiline: true },
  { key: "site_about", label: "About text", multiline: true },
  { key: "site_step_1", label: "How it works — step 1" },
  { key: "site_step_2", label: "How it works — step 2" },
  { key: "site_step_3", label: "How it works — step 3" },
  { key: "site_phone", label: "Phone" },
  { key: "site_email", label: "Email" },
  { key: "site_address", label: "Address", multiline: true },
  { key: "site_hours", label: "Business hours" },
  { key: "site_cta_label", label: "Primary button label" },
  { key: "site_cta_secondary", label: "Secondary button label" },
  { key: "site_footer_text", label: "Footer text (after © year)" },
];

const MONEY_FIELDS = [
  "currency_code",
  "currency_symbol",
  "currency_locale",
  "company_bank_name",
  "company_account_number",
  "company_ifsc",
  "company_bank_branch",
  "company_upi_vpa",
];

const BRAND_SLOTS: Array<{
  key: "brand_logo_light" | "brand_logo_dark" | "brand_favicon";
  purpose: MediaPurpose;
  title: string;
  help: string;
  previewClass: string;
  bgClass: string;
  fallback: string;
}> = [
  {
    key: "brand_logo_light",
    purpose: "brand_logo_light",
    title: "Logo — light theme",
    help: "Navy / dark mark for white and light backgrounds (landing, client app, login).",
    previewClass: "h-14 max-w-[220px]",
    bgClass: "bg-white",
    fallback: "/logo-light.png",
  },
  {
    key: "brand_logo_dark",
    purpose: "brand_logo_dark",
    title: "Logo — dark theme",
    help: "White / light mark for navy and dark backgrounds (admin sidebar, dark mode).",
    previewClass: "h-14 max-w-[220px]",
    bgClass: "bg-navy",
    fallback: "/logo-dark.png",
  },
  {
    key: "brand_favicon",
    purpose: "brand_favicon",
    title: "Favicon",
    help: "Browser tab icon for the whole app. Prefer PNG or ICO, square, at least 32×32.",
    previewClass: "h-10 w-10",
    bgClass: "bg-card",
    fallback: "/favicon.ico",
  },
];

export default function Page() {
  const { refreshBranding } = useBranding();
  const [form, setForm] = useState<Record<string, unknown> | null>(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    adminApi.settings().then((res) =>
      setForm({
        ...res.settings,
        razorpay_enabled: res.settings.razorpay_enabled === "1" || res.settings.razorpay_enabled === true,
        app_force_update: res.settings.app_force_update === "1" || res.settings.app_force_update === true,
      }),
    );
  }, []);

  if (!form) return <Skeleton className="h-64 w-full" />;

  async function onUpload(key: (typeof BRAND_SLOTS)[number]["key"], purpose: MediaPurpose, file?: File | null) {
    if (!file || !form) return;
    setUploading(key);
    setError("");
    setMsg("");
    try {
      const uploaded = await uploadMedia(file, purpose);
      setForm({ ...form, [key]: uploaded.url });
      setMsg(`${key.replace(/_/g, " ")} uploaded. Click Save settings to apply app-wide.`);
    } catch {
      setError("Upload failed. Use JPG, PNG, WEBP, or ICO under 5 MB.");
    } finally {
      setUploading(null);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    setError("");
    setSaving(true);
    try {
      await adminApi.updateSettings(form);
      await refreshBranding();
      setMsg("Settings saved. Logos and favicon now apply across the whole app.");
    } catch {
      setError("Couldn’t save settings. Check the fields and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold sm:text-2xl">Settings</h1>
        <p className="text-sm text-muted">Brand logos, favicon, website copy, Android release gate, currency, and bank</p>
      </div>

      <form className="space-y-4" onSubmit={onSubmit}>
        <Card>
          <CardContent className="space-y-4 p-4 sm:p-5">
            <div>
              <h2 className="font-bold">Brand (all apps)</h2>
              <p className="text-sm text-muted">
                Set light + dark logos and the favicon once. They update landing, login, register,
                client, rider, and admin after you save.
              </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {BRAND_SLOTS.map((slot) => {
                const current = String(form[slot.key] ?? "").trim();
                const preview = current || slot.fallback;
                return (
                  <div key={slot.key} className="rounded-2xl border border-border bg-background/40 p-4">
                    <p className="font-semibold">{slot.title}</p>
                    <p className="mt-1 text-xs text-muted">{slot.help}</p>
                    <div
                      className={`mt-3 flex min-h-[5.5rem] items-center justify-center rounded-xl border border-border/80 p-3 ${slot.bgClass}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={preview}
                        alt={slot.title}
                        className={`object-contain ${slot.previewClass}`}
                      />
                    </div>
                    <input
                      ref={(el) => {
                        fileRefs.current[slot.key] = el;
                      }}
                      type="file"
                      accept={slot.key === "brand_favicon" ? "image/png,image/x-icon,image/webp,image/jpeg,.ico" : "image/png,image/jpeg,image/webp"}
                      className="hidden"
                      onChange={(e) => onUpload(slot.key, slot.purpose, e.target.files?.[0])}
                    />
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={uploading === slot.key}
                        onClick={() => fileRefs.current[slot.key]?.click()}
                      >
                        {uploading === slot.key ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <ImagePlus className="h-4 w-4" />
                        )}
                        Upload
                      </Button>
                      {current ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setForm({ ...form, [slot.key]: "" })}
                        >
                          <Trash2 className="h-4 w-4" />
                          Use default
                        </Button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 p-4 sm:p-5">
            <div>
              <h2 className="font-bold">Website (public page)</h2>
              <p className="text-sm text-muted">These fields power the guest landing page at `/`</p>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {SITE_FIELDS.map(({ key, label, multiline }) => (
                <div key={key} className={multiline ? "md:col-span-2" : ""}>
                  <Label htmlFor={key}>{label}</Label>
                  {multiline ? (
                    <textarea
                      id={key}
                      className="min-h-20 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm"
                      value={String(form[key] ?? "")}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    />
                  ) : (
                    <Input
                      id={key}
                      value={String(form[key] ?? "")}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 p-4 sm:p-5">
            <div>
              <h2 className="font-bold">Android app release</h2>
              <p className="text-sm text-muted">
                Min version gate for the Capacitor rider shell. Force update blocks older native builds.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <Label htmlFor="app_min_version">Minimum version</Label>
                <Input
                  id="app_min_version"
                  placeholder="1.0.0"
                  value={String(form.app_min_version ?? "1.0.0")}
                  onChange={(e) => setForm({ ...form, app_min_version: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="app_store_url">Play Store URL</Label>
                <Input
                  id="app_store_url"
                  placeholder="https://play.google.com/store/apps/details?id=…"
                  value={String(form.app_store_url ?? "")}
                  onChange={(e) => setForm({ ...form, app_store_url: e.target.value })}
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="app_update_message">Update message</Label>
                <Input
                  id="app_update_message"
                  value={String(form.app_update_message ?? "")}
                  onChange={(e) => setForm({ ...form, app_update_message: e.target.value })}
                />
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold md:col-span-2">
                <input
                  type="checkbox"
                  checked={
                    form.app_force_update === true ||
                    form.app_force_update === "1" ||
                    form.app_force_update === 1
                  }
                  onChange={(e) => setForm({ ...form, app_force_update: e.target.checked })}
                />
                Force update (block older native apps)
              </label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 p-4 sm:p-5">
            <h2 className="font-bold">Currency &amp; payments</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {MONEY_FIELDS.map((key) => (
                <div key={key}>
                  <Label>{key.replace(/_/g, " ")}</Label>
                  <Input
                    value={String(form[key] ?? "")}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  />
                </div>
              ))}
              <div>
                <Label>Display mode</Label>
                <select
                  className="flex h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
                  value={String(form.currency_display_mode || "totals")}
                  onChange={(e) => setForm({ ...form, currency_display_mode: e.target.value })}
                >
                  <option value="note">Note</option>
                  <option value="lines">Lines</option>
                  <option value="totals">Totals</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={!!form.razorpay_enabled}
                  onChange={(e) => setForm({ ...form, razorpay_enabled: e.target.checked })}
                />
                Razorpay enabled
              </label>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={saving || !!uploading}>
            {saving ? "Saving…" : "Save settings"}
          </Button>
          {msg && <p className="text-sm text-success">{msg}</p>}
          {error && <p className="text-sm text-danger">{error}</p>}
        </div>
      </form>
    </div>
  );
}
