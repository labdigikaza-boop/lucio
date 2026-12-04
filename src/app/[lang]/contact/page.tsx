import type { Metadata } from "next";
import { getDictionary, isValidLocale, DEFAULT_LOCALE, type Locale } from "@/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { ContactForm } from "@/components/ContactForm";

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
    subPath: "/contact",
    title: dict.seo.contact.title,
    description: dict.seo.contact.description,
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : DEFAULT_LOCALE;
  const dict = getDictionary(locale);

  return (
    <div className="bg-ivory-50 py-14 lg:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
            {dict.contactPage.eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-navy-900 sm:text-5xl">
            {dict.contactPage.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            {dict.contactPage.subtitle}
          </p>
        </div>

        <div className="mt-10">
          <ContactForm locale={locale} dict={dict} />
        </div>
      </div>
    </div>
  );
}
