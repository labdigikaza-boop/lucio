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
];

describe("Multilingual dictionaries (7 languages)", () => {
  it("supports French plus six additional languages", () => {
    expect(LOCALES).toEqual(["fr", "en", "es", "de", "it", "pt", "nl"]);
    expect(LOCALES).toHaveLength(7);
  });

  it("contains matching non-empty keys across all 7 dictionaries", () => {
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

  it("includes Marcelino Duig and the 4 named testimonials without raw filenames", () => {
    for (const locale of LOCALES) {
      const dict = DICTIONARIES[locale];
      expect(dict.brand.ceoName).toBe("Marcelino Duig");
      expect(dict.testimonials.map((t) => t.name)).toEqual([
        "Hector Spent",
        "Manuella Bizon",
        "Philippe Nikovic",
        "Stanislas Beaudou",
      ]);

      const allText = collectStringLeaves(dict)
        .map(([, v]) => v)
        .join(" ");
      for (const forbidden of FORBIDDEN_RAW_FILENAMES) {
        expect(allText).not.toContain(forbidden);
      }
    }
  });
});
