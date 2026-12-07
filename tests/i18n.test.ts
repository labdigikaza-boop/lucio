import { describe, expect, it } from "vitest";
import { DICTIONARIES, LOCALES } from "@/i18n";

function collectStringLeaves(obj: unknown, prefix = ""): Array<[string, string]> {
  if (typeof obj === "string") {
    return [[prefix, obj]];
  }
  if (Array.isArray(obj)) {
    return obj.flatMap((item, index) =>
      collectStringLeaves(item, `${prefix}[${index}]`),
    );
  }
  if (obj && typeof obj === "object") {
    return Object.entries(obj).flatMap(([key, value]) =>
      collectStringLeaves(value, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [];
}

const FORBIDDEN_RAW_FILENAMES = [
  "Accueil.jpg",
  "Accueil 2.jpg",
  "logo du site.jpg",
  "Marcelino Duig.jpg",
  "Témoignage _Hector Spent",
  "Témoignage _Manuella BIZON",
  "Témoignage _philippe Nikovic",
  "Témoignage _Stanilas BEAUDOU",
  "Banque partenaire",
  "BNP PARIBAS.jpg",
  "DANSKE BANK.jpg",
  "DEUTSCHE BANK.jpg",
  "C:\\Users",
];

describe("Multilingual dictionaries (9 languages)", () => {
  it("supports French plus eight additional languages including Danish and Swedish", () => {
    expect(LOCALES).toEqual([
      "fr",
      "en",
      "es",
      "de",
      "it",
      "pt",
      "nl",
      "da",
      "sv",
    ]);
    expect(LOCALES).toHaveLength(9);
  });

  it("contains matching non-empty keys across all 9 dictionaries", () => {
    const frLeaves = collectStringLeaves(DICTIONARIES.fr);
    const frKeys = frLeaves.map(([k]) => k);

    for (const locale of LOCALES) {
      const dict = DICTIONARIES[locale];
      const leaves = collectStringLeaves(dict);
      expect(leaves.map(([k]) => k)).toEqual(frKeys);

      for (const [key, value] of leaves) {
        expect(value.trim().length, `${locale}:${key} is empty`).toBeGreaterThan(0);
      }
    }
  });

  it("includes Marcelino Duig, 4 testimonials, 5 partner banks, and 2-step form without raw filenames", () => {
    for (const locale of LOCALES) {
      const dict = DICTIONARIES[locale];
      expect(dict.brand.ceoName).toBe("Marcelino Duig");
      expect(dict.applyPage.steps).toHaveLength(2);
      expect(dict.testimonials.map((t) => t.name)).toEqual([
        "Hector Spent",
        "Manuella Bizon",
        "Philippe Nikovic",
        "Stanislas Beaudou",
      ]);
      expect(dict.partners).toHaveLength(5);

      const allText = collectStringLeaves(dict)
        .map(([, v]) => v)
        .join(" ");
      for (const forbidden of FORBIDDEN_RAW_FILENAMES) {
        expect(allText).not.toContain(forbidden);
      }
    }
  });
});
