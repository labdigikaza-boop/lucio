import Link from "next/link";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
}

export function Footer({ locale, dict }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy-950 text-slate-200">
      <div className="border-b border-white/10 bg-navy-900/70">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3.5 text-xs text-gold-100 sm:px-6 lg:px-8">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-gold-400"
            aria-hidden="true"
          />
          <p>{dict.brand.creditWarning}</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-3 lg:px-8">
        <div>
          <Link href={`/${locale}`} className="inline-flex items-center gap-3">
            <div className="relative h-10 w-10 overflow-hidden rounded-lg border border-gold-400/40 bg-ivory-100">
              <Image
                src="/images/brand-logo.jpg"
                alt={dict.brand.logoAlt}
                fill
                sizes="40px"
                className="object-cover"
              />
            </div>
            <div>
              <p className="font-serif text-lg font-bold text-white">
                {dict.brand.name}
              </p>
              <p className="text-xs text-gold-400">{dict.brand.ceoName}</p>
            </div>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            {dict.footer.description}
          </p>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-gold-400">
            {dict.footer.navigationTitle}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
            <li>
              <Link href={`/${locale}`} className="hover:text-white transition">
                {dict.nav.home}
              </Link>
            </li>
            <li>
              <Link
                href={`/${locale}/solutions`}
                className="hover:text-white transition"
              >
                {dict.nav.solutions}
              </Link>
            </li>
            <li>
              <Link
                href={`/${locale}/simulateur`}
                className="hover:text-white transition"
              >
                {dict.nav.simulator}
              </Link>
            </li>
            <li>
              <Link
                href={`/${locale}/demande`}
                className="hover:text-white transition"
              >
                {dict.nav.apply}
              </Link>
            </li>
            <li>
              <Link
                href={`/${locale}/a-propos`}
                className="hover:text-white transition"
              >
                {dict.nav.about}
              </Link>
            </li>
            <li>
              <Link
                href={`/${locale}/contact`}
                className="hover:text-white transition"
              >
                {dict.nav.contact}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-gold-400">
            {dict.footer.solutionsTitle}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
            <li>
              <Link
                href={`/${locale}/simulateur?type=personal`}
                className="hover:text-white transition"
              >
                {dict.products.personal.name}
              </Link>
            </li>
            <li>
              <Link
                href={`/${locale}/simulateur?type=mortgage`}
                className="hover:text-white transition"
              >
                {dict.products.mortgage.name}
              </Link>
            </li>
            <li>
              <Link
                href={`/${locale}/simulateur?type=business`}
                className="hover:text-white transition"
              >
                {dict.products.business.name}
              </Link>
            </li>
            <li>
              <Link
                href={`/${locale}/simulateur?type=consolidation`}
                className="hover:text-white transition"
              >
                {dict.products.consolidation.name}
              </Link>
            </li>
            <li>
              <Link
                href={`/${locale}/simulateur?type=equipment`}
                className="hover:text-white transition"
              >
                {dict.products.equipment.name}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {year} {dict.footer.rights}
          </p>
          <p>
            {dict.brand.ceoName} — {dict.brand.ceoTitle}
          </p>
        </div>
      </div>
    </footer>
  );
}
