import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import {
  ArrowRight,
  CheckCircle2,
  Quote,
  ShieldCheck,
  TrendingUp,
  Lock,
  Landmark,
  Users,
} from "lucide-react";
import {
  getDictionary,
  isValidLocale,
  DEFAULT_LOCALE,
  LOCALES,
  type Locale,
} from "@/i18n";
import { buildPageMetadata, getBaseUrl } from "@/lib/seo";
import { LOAN_PRODUCTS, formatCurrency, type LoanTypeId } from "@/lib/finance";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : DEFAULT_LOCALE;
  const dict = getDictionary(locale);

  return buildPageMetadata({
    locale,
    subPath: "",
    title: dict.seo.home.title,
    description: dict.seo.home.description,
  });
}

const PRODUCT_ORDER: LoanTypeId[] = [
  "personal",
  "mortgage",
  "business",
  "consolidation",
  "equipment",
];

const PILLAR_ICONS = [ShieldCheck, Lock, TrendingUp, Users];

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const baseUrl = getBaseUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FinancialService",
    name: dict.brand.name,
    url: `${baseUrl}/${locale}`,
    logo: `${baseUrl}/images/brand-logo.jpg`,
    image: `${baseUrl}/images/hero-advisory.jpg`,
    description: dict.seo.home.description,
    founder: {
      "@type": "Person",
      name: dict.brand.ceoName,
      jobTitle: dict.brand.ceoTitle,
    },
    availableLanguage: [...LOCALES],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(200,146,43,0.16),_transparent_52%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-500/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-gold-400">
              <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.home.eyebrow}</span>
            </span>

            <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-white sm:text-5xl">
              {dict.home.heroTitle}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {dict.home.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href={`/${locale}/simulateur`}
                className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-6 py-3.5 text-sm font-bold text-navy-950 shadow-lg transition hover:bg-gold-400"
              >
                <span>{dict.home.heroPrimaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={`/${locale}/solutions`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <span>{dict.home.heroSecondaryCta}</span>
              </Link>
            </div>

            <ul className="mt-8 space-y-2.5 text-sm text-slate-300">
              {dict.home.trustBadges.map((badge) => (
                <li key={badge} className="flex items-center gap-2.5">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-gold-400"
                    aria-hidden="true"
                  />
                  <span>{badge}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-navy-900 shadow-2xl">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/images/hero-advisory.jpg"
                  alt={dict.home.heroImageAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="border-t border-white/10 bg-navy-950/90 px-5 py-4">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {dict.home.metrics.map((metric) => (
                    <div key={metric.label}>
                      <p className="font-mono text-lg font-bold text-gold-400 tabular-nums">
                        {metric.value}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
                        {metric.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Digital Platform Showcase (Accueil 2) */}
      <section className="border-b border-slate-200/80 bg-white py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 executive-shadow">
              <div className="relative aspect-[16/11] w-full">
                <Image
                  src="/images/platform-showcase.jpg"
                  alt={dict.home.platformImageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
              {dict.home.platformEyebrow}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
              {dict.home.platformTitle}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {dict.home.platformDescription}
            </p>

            <ul className="mt-6 space-y-3">
              {dict.home.platformBullets.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-700">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <Link
                href={`/${locale}/simulateur`}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-navy-800"
              >
                <span>{dict.home.heroPrimaryCta}</span>
                <ArrowRight className="h-4 w-4 text-gold-400" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Loan Solutions Overview */}
      <section className="bg-ivory-100 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
                {dict.home.solutionsEyebrow}
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
                {dict.home.solutionsTitle}
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
                {dict.home.solutionsSubtitle}
              </p>
            </div>
            <Link
              href={`/${locale}/solutions`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-600"
            >
              <span>{dict.home.solutionsViewAll}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PRODUCT_ORDER.map((id) => {
              const product = dict.products[id];
              const spec = LOAN_PRODUCTS[id];
              return (
                <article
                  key={id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 executive-shadow"
                >
                  <div>
                    <h3 className="font-serif text-xl font-bold text-navy-900">
                      {product.name}
                    </h3>
                    <p className="mt-2 text-sm font-medium text-slate-700">
                      {product.tagline}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {product.description}
                    </p>
                    <p className="mt-4 font-mono text-xs text-slate-500 tabular-nums">
                      {formatCurrency(spec.minAmount, locale)} –{" "}
                      {formatCurrency(spec.maxAmount, locale)} · {spec.minMonths}–
                      {spec.maxMonths} {dict.solutionsPage.monthsUnit}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4">
                    <Link
                      href={`/${locale}/simulateur?type=${id}`}
                      className="flex-1 rounded-lg bg-navy-900 px-3.5 py-2 text-center text-xs font-semibold text-white hover:bg-navy-800"
                    >
                      {dict.solutionsPage.simulateBtn}
                    </Link>
                    <Link
                      href={`/${locale}/demande?type=${id}`}
                      className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-navy-900 hover:bg-ivory-100"
                    >
                      {dict.solutionsPage.applyBtn}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* CEO Message — Marcelino Duig */}
      <section className="bg-navy-900 py-16 text-white lg:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
            {dict.home.ceoEyebrow}
          </p>
          <h2 className="mt-3 font-serif text-2xl font-bold leading-snug text-white sm:text-4xl">
            {dict.home.ceoTitle}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
            {dict.home.ceoMessage}
          </p>
          <div className="mt-6">
            <p className="font-serif text-lg font-bold text-white">
              {dict.brand.ceoName}
            </p>
            <p className="text-xs font-medium text-gold-400">
              {dict.home.ceoSignatureRole}
            </p>
          </div>
          <div className="mt-8">
            <Link
              href={`/${locale}/a-propos`}
              className="inline-flex items-center gap-2 rounded-xl border border-gold-400/40 bg-gold-500/10 px-5 py-3 text-sm font-semibold text-gold-400 transition hover:bg-gold-500/20"
            >
              <span>{dict.home.ceoCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Client Testimonials */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
              {dict.home.testimonialsEyebrow}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
              {dict.home.testimonialsTitle}
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              {dict.home.testimonialsSubtitle}
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {dict.testimonials.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-ivory-50 p-5 executive-shadow"
              >
                <div>
                  <div className="flex items-center gap-3.5">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-gold-400/50">
                      <Image
                        src={item.image}
                        alt={item.alt}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-serif text-base font-bold text-navy-900">
                        {item.name}
                      </h3>
                      <p className="text-xs text-slate-500">{item.role}</p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <Quote
                      className="h-4 w-4 text-gold-600"
                      aria-hidden="true"
                    />
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      {item.quote}
                    </p>
                  </div>
                </div>

                <p className="mt-5 border-t border-slate-200/80 pt-3 text-xs font-semibold text-navy-800">
                  {item.loanCategory}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Partner Banks */}
      <section className="border-t border-slate-200 bg-ivory-50 py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
              {dict.home.partnersEyebrow}
            </p>
            <h2 className="mt-2 font-serif text-2xl font-bold text-navy-900 sm:text-3xl">
              {dict.home.partnersTitle}
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              {dict.home.partnersSubtitle}
            </p>
          </div>

          <div className="partner-marquee-wrapper relative mt-10 overflow-hidden">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-ivory-50 to-transparent sm:w-20" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-ivory-50 to-transparent sm:w-20" />

            <div className="animate-partner-marquee flex w-max gap-5 py-2">
              {[...dict.partners, ...dict.partners].map((partner, index) => {
                const isClone = index >= dict.partners.length;
                return (
                  <div
                    key={`${partner.id}-${index}`}
                    aria-hidden={isClone || undefined}
                    className="flex w-52 shrink-0 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-5 executive-shadow transition hover:-translate-y-0.5 sm:w-60"
                  >
                    <div className="relative h-16 w-full">
                      <Image
                        src={partner.image}
                        alt={isClone ? "" : partner.alt}
                        fill
                        sizes="240px"
                        className="object-contain"
                      />
                    </div>
                    <p className="mt-3 text-center text-xs font-semibold text-navy-900">
                      {partner.name}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Standards & Security Pillars */}
      <section className="border-t border-slate-200 bg-ivory-100 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
              {dict.home.pillarsEyebrow}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
              {dict.home.pillarsTitle}
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {dict.home.pillars.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 executive-shadow"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-serif text-lg font-bold text-navy-900">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-navy-900 px-6 py-10 text-white executive-shadow sm:px-10 md:flex-row md:items-center">
            <div>
              <h2 className="font-serif text-2xl font-bold sm:text-3xl">
                {dict.home.finalCtaTitle}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-300">
                {dict.home.finalCtaSubtitle}
              </p>
            </div>
            <Link
              href={`/${locale}/demande`}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gold-500 px-6 py-3.5 text-sm font-bold text-navy-950 transition hover:bg-gold-400"
            >
              <span>{dict.home.finalCtaButton}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
