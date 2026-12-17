"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Clock3,
  Droplets,
  Mail,
  MapPin,
  Phone,
  Shirt,
  Sparkles,
  Truck,
  Wind,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { roleHome } from "@/lib/roleHome";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

type Website = {
  hero_title: string;
  hero_subtitle: string;
  about: string;
  steps: string[];
  phone: string;
  email: string;
  address: string;
  hours: string;
  cta_label: string;
  cta_secondary: string;
  footer_text: string;
};

type Service = { id: number; name: string; code?: string };

const fallbackWebsite: Website = {
  hero_title: "Fresh laundry, picked up from home",
  hero_subtitle: "SWACHHA Laundry — doorstep pickup and delivery for homes and businesses.",
  about:
    "We handle wash, iron, dry cleaning, and more with care. Retail and commercial clients get clear pricing and reliable turnaround.",
  steps: [
    "Book a pickup from the app or website",
    "We collect, clean, and care for your clothes",
    "Fresh clothes delivered to your door",
  ],
  phone: "",
  email: "hello@swachha.local",
  address: "",
  hours: "Mon–Sat · 9:00 AM – 7:00 PM",
  cta_label: "Book a pickup",
  cta_secondary: "Sign in",
  footer_text: "SWACHHA Laundry",
};

const serviceIcons: Record<string, typeof Shirt> = {
  WASH_FOLD: Shirt,
  WASH_IRON: Wind,
  DRY_CLEAN: Sparkles,
  STEAM_PRESS: Wind,
  SHOE_CARE: Droplets,
};

function serviceIcon(service: Service) {
  if (service.code && serviceIcons[service.code]) return serviceIcons[service.code];
  const n = service.name.toLowerCase();
  if (n.includes("dry")) return Sparkles;
  if (n.includes("iron") || n.includes("press")) return Wind;
  if (n.includes("shoe")) return Droplets;
  return Shirt;
}

export default function HomePage() {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();
  const [website, setWebsite] = useState<Website>(fallbackWebsite);
  const [services, setServices] = useState<Service[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (isAuthenticated && user) {
      router.replace(`${roleHome(user.role)}/`);
      return;
    }
    setReady(true);
  }, [loading, isAuthenticated, user, router]);

  useEffect(() => {
    if (!ready || isAuthenticated) return;
    Promise.all([
      api.get("/settings/public").catch(() => ({ data: null })),
      api.get("/services").catch(() => ({ data: [] })),
    ]).then(([settingsRes, servicesRes]) => {
      const w = settingsRes.data?.website;
      if (w) {
        setWebsite({
          hero_title: w.hero_title || fallbackWebsite.hero_title,
          hero_subtitle: w.hero_subtitle || fallbackWebsite.hero_subtitle,
          about: w.about || fallbackWebsite.about,
          steps: Array.isArray(w.steps) && w.steps.length ? w.steps : fallbackWebsite.steps,
          phone: w.phone || "",
          email: w.email || fallbackWebsite.email,
          address: w.address || "",
          hours: w.hours || fallbackWebsite.hours,
          cta_label: w.cta_label || fallbackWebsite.cta_label,
          cta_secondary: w.cta_secondary || fallbackWebsite.cta_secondary,
          footer_text: w.footer_text || fallbackWebsite.footer_text,
        });
      }
      setServices(servicesRes.data?.data || servicesRes.data || []);
    });
  }, [ready, isAuthenticated]);

  if (loading || !ready || isAuthenticated) {
    return (
      <div className="sw-gradient flex min-h-dvh items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-3">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  const listedServices =
    services.length > 0
      ? services
      : [
          { id: 0, name: "Wash & Fold", code: "WASH_FOLD" },
          { id: 1, name: "Wash & Iron", code: "WASH_IRON" },
          { id: 2, name: "Dry Cleaning", code: "DRY_CLEAN" },
        ];

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sw-nav-glass absolute inset-x-0 top-0 z-40 border-b border-white/10 bg-navy/30 text-white backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <BrandLogo className="h-10 max-w-[180px] brightness-110 sm:h-11 sm:max-w-[200px]" />
          <div className="flex items-center gap-2">
            <ThemeToggle
              compact
              className="border-white/25 bg-white/10 text-white hover:bg-white/15"
            />
            <Button
              asChild
              variant="secondary"
              size="sm"
              className="hidden border-white/30 bg-white/10 text-white hover:bg-white/20 sm:inline-flex"
            >
              <Link href="/login/">{website.cta_secondary}</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/register/">{website.cta_label}</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="relative min-h-[min(92dvh,820px)] overflow-hidden">
          <Image
            src="/landing/hero.jpg"
            alt="Freshly pressed laundry ready for doorstep pickup"
            fill
            priority
            sizes="100vw"
            className="sw-hero-media object-cover object-center"
          />
          <div className="sw-landing-hero absolute inset-0" />
          <div className="relative z-10 mx-auto flex min-h-[min(92dvh,820px)] max-w-6xl flex-col justify-end px-4 pb-14 pt-28 sm:px-6 sm:pb-20 md:justify-center md:pb-24">
            <div className="max-w-2xl space-y-5 text-white">
              <BrandLogo className="sw-fade-up h-12 max-w-[220px] brightness-110 sm:h-14 sm:max-w-[260px]" />
              <h1 className="sw-fade-up sw-fade-up-delay-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
                {website.hero_title}
              </h1>
              <p className="sw-fade-up sw-fade-up-delay-2 max-w-xl text-base text-white/85 sm:text-lg">
                {website.hero_subtitle}
              </p>
              <div className="sw-fade-up sw-fade-up-delay-3 flex flex-wrap gap-3 pt-1">
                <Button asChild size="lg" className="w-auto px-6 shadow-float">
                  <Link href="/register/">
                    <Sparkles className="h-4 w-4" />
                    {website.cta_label}
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="secondary"
                  size="lg"
                  className="w-auto border-white/30 bg-white/10 px-6 text-white hover:bg-white/20"
                >
                  <Link href="/login/">
                    {website.cta_secondary}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="sw-gradient border-b border-border/70 py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-copper">Services</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">Care for every fabric</h2>
              <p className="mt-2 text-muted">
                Homes and commercial clients — clear pricing, reliable turnaround.
              </p>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {listedServices.map((s) => {
                const Icon = serviceIcon(s);
                return (
                  <div
                    key={s.id}
                    className="group flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:border-copper/40 hover:shadow-float"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy text-white transition group-hover:bg-copper">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-display text-lg font-semibold">{s.name}</p>
                      <p className="mt-1 text-sm text-muted">Professional finish, ready for pickup</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-14 sm:py-16">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
            <div className="relative overflow-hidden rounded-[1.75rem] border border-border shadow-float">
              <Image
                src="/landing/delivery.jpg"
                alt="Doorstep laundry delivery bag at a home entrance"
                width={960}
                height={720}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-copper">How it works</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">Simple from book to door</h2>
              <ol className="mt-8 space-y-5">
                {website.steps.map((step, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-copper text-sm font-bold text-white shadow-soft">
                      {i + 1}
                    </span>
                    <div className="pt-1.5">
                      <p className="font-semibold leading-snug">{step}</p>
                      {i === 1 && (
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                          <Truck className="h-3.5 w-3.5 text-copper" />
                          Tracked pickup &amp; delivery
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
              <Button asChild className="mt-8 w-auto px-6">
                <Link href="/register/">
                  {website.cta_label}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="border-y border-border/70 bg-card/50 py-14 sm:py-16">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
            <div className="order-2 lg:order-1">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-copper">About</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">Built for trust &amp; finish</h2>
              <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{website.about}</p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-card p-4">
                  <p className="font-display text-2xl font-bold text-copper">Retail</p>
                  <p className="mt-1 text-sm text-muted">Homes &amp; apartments</p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-4">
                  <p className="font-display text-2xl font-bold text-navy dark:text-water">Commercial</p>
                  <p className="mt-1 text-sm text-muted">Hotels, clinics &amp; offices</p>
                </div>
              </div>
            </div>
            <div className="relative order-1 overflow-hidden rounded-[1.75rem] border border-border shadow-float lg:order-2">
              <Image
                src="/landing/care.jpg"
                alt="Professional garment care and steam pressing"
                width={960}
                height={720}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>

        <section className="sw-gradient py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="overflow-hidden rounded-[1.75rem] border border-border bg-navy px-6 py-10 text-white shadow-float sm:px-10 sm:py-12">
              <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-copper">Contact</p>
                  <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">Ready when you are</h2>
                  <p className="mt-3 max-w-lg text-white/75">
                    Reach us for pickups, commercial rates, or account help.
                  </p>
                  <div className="mt-6 space-y-3 text-sm">
                    {website.phone && (
                      <p className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-copper" />
                        <a className="font-semibold hover:text-copper" href={`tel:${website.phone}`}>
                          {website.phone}
                        </a>
                      </p>
                    )}
                    {website.email && (
                      <p className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-copper" />
                        <a className="font-semibold hover:text-copper" href={`mailto:${website.email}`}>
                          {website.email}
                        </a>
                      </p>
                    )}
                    {website.address && (
                      <p className="flex items-start gap-2 text-white/75">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-copper" />
                        {website.address}
                      </p>
                    )}
                    {website.hours && (
                      <p className="flex items-center gap-2 text-white/75">
                        <Clock3 className="h-4 w-4 text-copper" />
                        {website.hours}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 lg:justify-end">
                  <Button asChild size="lg" className="w-auto px-6">
                    <Link href="/register/">{website.cta_label}</Link>
                  </Button>
                  <Button
                    asChild
                    variant="secondary"
                    size="lg"
                    className="w-auto border-white/25 bg-white/10 px-6 text-white hover:bg-white/20"
                  >
                    <Link href="/login/">{website.cta_secondary}</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <BrandLogo className="h-9 max-w-[160px]" />
          <p className="text-sm text-muted">
            © {new Date().getFullYear()} {website.footer_text}
          </p>
          <div className="flex gap-4 text-sm font-semibold">
            <Link href="/login/" className="text-copper hover:underline">
              {website.cta_secondary}
            </Link>
            <Link href="/register/" className="hover:underline">
              {website.cta_label}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
