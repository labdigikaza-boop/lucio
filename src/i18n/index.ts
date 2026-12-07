import { DEFAULT_LOCALE, isValidLocale, type Locale } from "./config";
import type { Dictionary } from "./types";
import { fr } from "./dictionaries/fr";
import { en } from "./dictionaries/en";
import { es } from "./dictionaries/es";
import { de } from "./dictionaries/de";
import { it } from "./dictionaries/it";
import { pt } from "./dictionaries/pt";
import { nl } from "./dictionaries/nl";
import { da } from "./dictionaries/da";
import { sv } from "./dictionaries/sv";

export const DICTIONARIES: Record<Locale, Dictionary> = {
  fr,
  en,
  es,
  de,
  it,
  pt,
  nl,
  da,
  sv,
};

export function getDictionary(locale: string): Dictionary {
  if (isValidLocale(locale)) {
    return DICTIONARIES[locale];
  }
  return DICTIONARIES[DEFAULT_LOCALE];
}

export * from "./config";
export * from "./types";
