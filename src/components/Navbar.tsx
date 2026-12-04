"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Globe, Menu, X, ArrowUpRight } from "lucide-react";
import { LOCALES, LOCALE_METADATA, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

interface NavbarProps {
  locale: Locale;
  dict: Dictionary;
}

export function Navbar({ locale, dict }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const pathname = usePathname() || `/${locale}`;

  const subPath = pathname.replace(new RegExp(`^/${locale}(?=/|$)`), "") || "";

  const navItems = [
    { href: `/${locale}`, label: dict.nav.home, exact: true },
    { href: `/${locale}/solutions`, label: dict.nav.solutions },
    { href: `/${locale}/simulateur`, label: dict.nav.simulator },
    { href: `/${locale}/demande`, label: dict.nav.apply },
    { href: `/${locale}/a-propos`, label: dict.nav.about },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];

  const isActive = (href: string, exact = false) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-navy-900/10 bg-white/95 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {dict.nav.skipToContent}
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href={`/${locale}`}
          className="flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 rounded-lg"
        >
          <div className="relative h-10 w-10 overflow-hidden rounded-lg border border-gold-500/30 bg-ivory-100 shadow-xs">
            <Image
              src="/images/brand-logo.jpg"
              alt={dict.brand.logoAlt}
              fill
              sizes="40px"
              className="object-cover"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-lg font-bold tracking-tight text-navy-900 leading-tight">
              {dict.brand.name}
            </span>
            <span className="hidden text-[11px] font-medium tracking-wide text-slate-500 sm:block">
              {dict.brand.shortTagline}
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-navy-900/5 text-navy-900 font-semibold"
                    : "text-slate-600 hover:bg-ivory-100 hover:text-navy-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((prev) => !prev)}
              aria-expanded={langOpen}
              aria-label={dict.nav.languageLabel}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-ivory-50 px-2.5 py-2 text-xs font-semibold text-navy-900 transition hover:border-gold-500/50 hover:bg-ivory-100"
            >
              <Globe className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
              <span>{LOCALE_METADATA[locale].label}</span>
            </button>

            {langOpen && (
              <div
                role="menu"
                aria-label={dict.nav.languageLabel}
                className="absolute right-0 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
              >
                {LOCALES.map((loc) => {
                  const meta = LOCALE_METADATA[loc];
                  const target = `/${loc}${subPath}`;
                  return (
                    <Link
                      key={loc}
                      href={target}
                      onClick={() => setLangOpen(false)}
                      role="menuitem"
                      className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                        loc === locale
                          ? "bg-navy-900 text-white font-semibold"
                          : "text-slate-700 hover:bg-ivory-100"
                      }`}
                    >
                      <span>{meta.nativeName}</span>
                      <span className="text-xs opacity-75">{meta.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            href={`/${locale}/simulateur`}
            className="hidden items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-navy-800 sm:inline-flex"
          >
            <span>{dict.nav.ctaApply}</span>
            <ArrowUpRight className="h-4 w-4 text-gold-400" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? dict.nav.menuClose : dict.nav.menuOpen}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-navy-900 hover:bg-ivory-100 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-navy-900 text-white font-semibold"
                      : "text-slate-700 hover:bg-ivory-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href={`/${locale}/simulateur`}
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-gold-500 px-4 py-2.5 text-sm font-semibold text-navy-950"
            >
              <span>{dict.nav.ctaApply}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
