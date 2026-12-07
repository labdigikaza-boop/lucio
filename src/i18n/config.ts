export const LOCALES = [
  "fr",
  "en",
  "es",
  "de",
  "it",
  "pt",
  "nl",
  "da",
  "sv",
] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "fr";

export interface LocaleMeta {
  code: Locale;
  label: string;
  nativeName: string;
  hreflang: string;
}

export const LOCALE_METADATA: Record<Locale, LocaleMeta> = {
  fr: { code: "fr", label: "FR", nativeName: "Français", hreflang: "fr" },
  en: { code: "en", label: "EN", nativeName: "English", hreflang: "en" },
  es: { code: "es", label: "ES", nativeName: "Español", hreflang: "es" },
  de: { code: "de", label: "DE", nativeName: "Deutsch", hreflang: "de" },
  it: { code: "it", label: "IT", nativeName: "Italiano", hreflang: "it" },
  pt: { code: "pt", label: "PT", nativeName: "Português", hreflang: "pt" },
  nl: { code: "nl", label: "NL", nativeName: "Nederlands", hreflang: "nl" },
  da: { code: "da", label: "DA", nativeName: "Dansk", hreflang: "da" },
  sv: { code: "sv", label: "SV", nativeName: "Svenska", hreflang: "sv" },
};

export function isValidLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export const ROUTES = [
  "",
  "/solutions",
  "/simulateur",
  "/demande",
  "/a-propos",
  "/contact",
] as const;
