"use client";

import { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
  imageSrc?: string;
  imageAlt?: string;
};

export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
  imageSrc = "/landing/hero.jpg",
  imageAlt = "Fresh laundry ready for doorstep pickup",
}: Props) {
  return (
    <div className="relative min-h-dvh bg-background">
      <div className="absolute inset-0 lg:grid lg:grid-cols-2">
        <div className="relative hidden overflow-hidden lg:block">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            priority
            sizes="50vw"
            className="sw-hero-media object-cover object-center"
          />
          <div className="sw-landing-hero absolute inset-0" />
          <div className="relative z-10 flex h-full flex-col justify-between p-10 text-white">
            <Link href="/" className="inline-flex w-fit">
              <BrandLogo force="dark" className="h-12 max-w-[240px] brightness-110" />
            </Link>
            <div className="max-w-md space-y-3 pb-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-copper">SWACHHA Laundry</p>
              <h2 className="font-display text-3xl font-bold tracking-tight xl:text-4xl">
                Fresh laundry, picked up from home
              </h2>
              <p className="text-sm text-white/80">
                Doorstep pickup and delivery for homes and businesses — one calm place to manage every order.
              </p>
            </div>
          </div>
        </div>
        <div className="relative sw-gradient" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-6xl flex-col px-4 py-6 sm:px-6 lg:grid lg:grid-cols-2 lg:items-center lg:gap-10 lg:py-10">
        <div className="hidden lg:block" aria-hidden />

        <div className="mx-auto w-full max-w-md lg:mx-0 lg:ml-auto">
          <div className="mb-5 flex items-center justify-between gap-3 lg:justify-end">
            <Link href="/" className="lg:hidden">
              <BrandLogo className="h-11 max-w-[200px]" />
            </Link>
            <ThemeToggle
              compact
              className="border-border/80 bg-card/80 shadow-soft backdrop-blur"
            />
          </div>

          <div className="sw-fade-up rounded-[1.75rem] border border-border/80 bg-card/90 p-5 shadow-float backdrop-blur-md sm:p-7">
            <div className="mb-5 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-copper">Welcome</p>
              <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
              <p className="text-sm text-muted">{subtitle}</p>
            </div>
            {children}
            {footer ? <div className="mt-5">{footer}</div> : null}
          </div>

          <p className="mt-5 text-center text-xs text-muted lg:text-left">
            © {new Date().getFullYear()} SWACHHA Laundry
          </p>
        </div>
      </div>
    </div>
  );
}
