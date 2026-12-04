import type { Metadata } from "next";
import { getDictionary, isValidLocale, DEFAULT_LOCALE, type Locale } from "@/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { LOAN_PRODUCTS, type LoanTypeId } from "@/lib/finance";
import { LoanApplicationForm } from "@/components/LoanApplicationForm";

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
    subPath: "/demande",
    title: dict.seo.apply.title,
    description: dict.seo.apply.description,
  });
}

export default async function ApplyPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ type?: string; amount?: string; months?: string }>;
}) {
  const { lang } = await params;
  const query = await searchParams;
  const locale: Locale = isValidLocale(lang) ? lang : DEFAULT_LOCALE;
  const dict = getDictionary(locale);

  const rawType = query.type as LoanTypeId | undefined;
  const initialType: LoanTypeId =
    rawType && rawType in LOAN_PRODUCTS ? rawType : "personal";
  const parsedAmount = query.amount ? Number(query.amount) : undefined;
  const parsedMonths = query.months ? Number(query.months) : undefined;

  return (
    <div className="bg-ivory-50 py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
            {dict.applyPage.eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-navy-900 sm:text-5xl">
            {dict.applyPage.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            {dict.applyPage.subtitle}
          </p>
        </div>

        <div className="mt-10">
          <LoanApplicationForm
            locale={locale}
            dict={dict}
            initialType={initialType}
            initialAmount={
              parsedAmount && Number.isFinite(parsedAmount)
                ? parsedAmount
                : undefined
            }
            initialMonths={
              parsedMonths && Number.isFinite(parsedMonths)
                ? parsedMonths
                : undefined
            }
          />
        </div>
      </div>
    </div>
  );
}
