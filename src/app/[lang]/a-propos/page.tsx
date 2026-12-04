import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Globe, ShieldCheck, ArrowRight } from "lucide-react";
import {
  getDictionary,
  isValidLocale,
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_METADATA,
  type Locale,
} from "@/i18n";
import { buildPageMetadata } from "@/lib/seo";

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
    subPath: "/a-propos",
    title: dict.seo.about.title,
    description: dict.seo.about.description,
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : DEFAULT_LOCALE;
  const dict = getDictionary(locale);

  return (
    <div className="bg-ivory-50 py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
            {dict.aboutPage.eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-navy-900 sm:text-5xl">
            {dict.aboutPage.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            {dict.aboutPage.subtitle}
          </p>
        </div>

        {/* Story & Leadership */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 executive-shadow sm:p-8 lg:col-span-7">
            <h2 className="font-serif text-2xl font-bold text-navy-900">
              {dict.aboutPage.storyTitle}
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              {dict.aboutPage.storyParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {dict.aboutPage.values.map((value) => (
                <div
                  key={value.title}
                  className="rounded-xl border border-slate-200/80 bg-ivory-50 p-4"
                >
                  <div className="flex items-center gap-2 text-navy-900">
                    <ShieldCheck
                      className="h-4 w-4 text-gold-600"
                      aria-hidden="true"
                    />
                    <h3 className="font-serif text-base font-bold">
                      {value.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {value.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <aside className="rounded-2xl bg-navy-900 p-6 text-white executive-shadow sm:p-8 lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
              {dict.aboutPage.leadershipEyebrow}
            </p>
            <div className="mt-4 overflow-hidden rounded-xl border border-gold-400/30 bg-navy-950">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/images/ceo-marcelino-duig.jpg"
                  alt={dict.home.ceoImageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 420px"
                  className="object-cover"
                />
              </div>
            </div>
            <h2 className="mt-5 font-serif text-xl font-bold text-white">
              {dict.aboutPage.leadershipTitle}
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-300">
              {dict.aboutPage.leadershipBio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-6">
              <Link
                href={`/${locale}/contact`}
                className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-navy-950 transition hover:bg-gold-400"
              >
                <span>{dict.nav.contact}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>

        {/* 7 Languages Showcase */}
        <section className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 executive-shadow sm:p-8">
          <div className="flex items-center gap-2.5 text-gold-600">
            <Globe className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-serif text-2xl font-bold text-navy-900">
              {dict.aboutPage.languagesTitle}
            </h2>
          </div>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            {dict.aboutPage.languagesSubtitle}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {LOCALES.map((loc) => {
              const meta = LOCALE_METADATA[loc];
              const active = loc === locale;
              return (
                <Link
                  key={loc}
                  href={`/${loc}/a-propos`}
                  className={`rounded-xl border px-3 py-3 text-center transition ${
                    active
                      ? "border-navy-900 bg-navy-900 text-white"
                      : "border-slate-200 bg-ivory-50 text-navy-900 hover:border-gold-500/60 hover:bg-ivory-100"
                  }`}
                >
                  <p className="font-mono text-xs font-bold opacity-75">
                    {meta.label}
                  </p>
                  <p className="mt-1 text-sm font-semibold">{meta.nativeName}</p>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
