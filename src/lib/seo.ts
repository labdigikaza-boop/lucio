import type { Metadata } from "next";
import { LOCALES, LOCALE_METADATA, type Locale } from "@/i18n/config";

export function getBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, "");
  }
  const vercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProdUrl) {
    return `https://${vercelProdUrl.replace(/^https?:\/\//i, "").replace(/\/+$/, "")}`;
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//i, "").replace(/\/+$/, "")}`;
  }
  return "https://lucioloanfinanxial.com";
}

export function buildLocaleAlternates(locale: Locale, subPath = "") {
  const normalizedPath =
    subPath.startsWith("/") || subPath === "" ? subPath : `/${subPath}`;
  const baseUrl = getBaseUrl();

  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[LOCALE_METADATA[loc].hreflang] =
      `${baseUrl}/${loc}${normalizedPath}`;
  }
  languages["x-default"] = `${baseUrl}/fr${normalizedPath}`;

  return {
    canonical: `${baseUrl}/${locale}${normalizedPath}`,
    languages,
  };
}

export function buildPageMetadata(params: {
  locale: Locale;
  subPath?: string;
  title: string;
  description: string;
}): Metadata {
  const { locale, subPath = "", title, description } = params;
  const alternates = buildLocaleAlternates(locale, subPath);

  return {
    title,
    description,
    alternates,
    openGraph: {
      type: "website",
      locale: LOCALE_METADATA[locale].hreflang,
      url: alternates.canonical,
      siteName: "Lucio Loan Financial",
      title,
      description,
      images: [
        {
          url: `${getBaseUrl()}/images/hero-advisory.jpg`,
          width: 1200,
          height: 800,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${getBaseUrl()}/images/hero-advisory.jpg`],
    },
  };
}
