import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getDictionary, isValidLocale, DEFAULT_LOCALE, type Locale } from "@/i18n";
import { buildPageMetadata } from "@/lib/seo";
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
    subPath: "/solutions",
    title: dict.seo.solutions.title,
    description: dict.seo.solutions.description,
  });
}

const PRODUCT_ORDER: LoanTypeId[] = [
  "personal",
  "mortgage",
  "business",
  "consolidation",
  "equipment",
];

export default async function SolutionsPage({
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
            {dict.solutionsPage.eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-navy-900 sm:text-5xl">
            {dict.solutionsPage.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            {dict.solutionsPage.subtitle}
          </p>
        </div>

        <div className="mt-12 space-y-6">
          {PRODUCT_ORDER.map((id) => {
            const product = dict.products[id];
            const spec = LOAN_PRODUCTS[id];

            return (
              <article
                key={id}
                className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 executive-shadow sm:p-8 lg:grid-cols-12"
              >
                <div className="lg:col-span-7">
                  <h2 className="font-serif text-2xl font-bold text-navy-900">
                    {product.name}
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-gold-600">
                    {product.tagline}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                    {product.description}
                  </p>

                  <ul className="mt-5 space-y-2">
                    {product.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-2.5 text-sm text-slate-700"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                          aria-hidden="true"
                        />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-ivory-50 p-5 lg:col-span-5">
                  <dl className="space-y-3 text-sm">
                    <div className="flex justify-between gap-2 border-b border-slate-200 pb-2">
                      <dt className="text-slate-500">
                        {dict.solutionsPage.amountLabel}
                      </dt>
                      <dd className="font-mono font-semibold text-navy-900 tabular-nums">
                        {formatCurrency(spec.minAmount, locale)} –{" "}
                        {formatCurrency(spec.maxAmount, locale)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2 border-b border-slate-200 pb-2">
                      <dt className="text-slate-500">
                        {dict.solutionsPage.durationLabel}
                      </dt>
                      <dd className="font-mono font-semibold text-navy-900 tabular-nums">
                        {spec.minMonths}–{spec.maxMonths}{" "}
                        {dict.solutionsPage.monthsUnit}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2 border-b border-slate-200 pb-2">
                      <dt className="text-slate-500">
                        {dict.solutionsPage.aprLabel}
                      </dt>
                      <dd className="font-mono font-bold text-gold-600 tabular-nums">
                        {spec.minAprPercent.toFixed(2)} % –{" "}
                        {spec.maxAprPercent.toFixed(2)} %
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {dict.solutionsPage.eligibilityLabel}
                      </dt>
                      <dd className="mt-1 text-xs leading-relaxed text-slate-600">
                        {product.eligibility}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      href={`/${locale}/simulateur?type=${id}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
                    >
                      <span>{dict.solutionsPage.simulateBtn}</span>
                      <ArrowRight className="h-4 w-4 text-gold-400" aria-hidden="true" />
                    </Link>
                    <Link
                      href={`/${locale}/demande?type=${id}`}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-ivory-100"
                    >
                      {dict.solutionsPage.applyBtn}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <section className="mt-14 overflow-hidden rounded-2xl border border-slate-200 bg-white executive-shadow">
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="font-serif text-2xl font-bold text-navy-900">
              {dict.solutionsPage.comparisonTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {dict.solutionsPage.comparisonSubtitle}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-ivory-100 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th scope="col" className="px-5 py-3.5 text-left">
                    {dict.simulator.loanTypeLabel}
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right">
                    {dict.solutionsPage.amountLabel}
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right">
                    {dict.solutionsPage.durationLabel}
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right">
                    {dict.solutionsPage.aprLabel}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PRODUCT_ORDER.map((id) => {
                  const spec = LOAN_PRODUCTS[id];
                  return (
                    <tr key={id} className="hover:bg-ivory-50">
                      <td className="px-5 py-3.5 font-semibold text-navy-900">
                        {dict.products[id].name}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono tabular-nums text-slate-700">
                        {formatCurrency(spec.minAmount, locale)} –{" "}
                        {formatCurrency(spec.maxAmount, locale)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono tabular-nums text-slate-700">
                        {spec.minMonths}–{spec.maxMonths}{" "}
                        {dict.solutionsPage.monthsUnit}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-bold tabular-nums text-gold-600">
                        {spec.minAprPercent.toFixed(2)} % –{" "}
                        {spec.maxAprPercent.toFixed(2)} %
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
