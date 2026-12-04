import type { MetadataRoute } from "next";
import { LOCALES, ROUTES } from "@/i18n/config";
import { getBaseUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getBaseUrl();
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const route of ROUTES) {
    const languages: Record<string, string> = {};
    for (const loc of LOCALES) {
      languages[loc] = `${baseUrl}/${loc}${route}`;
    }

    for (const loc of LOCALES) {
      entries.push({
        url: `${baseUrl}/${loc}${route}`,
        lastModified: now,
        changeFrequency: route === "" ? "weekly" : "monthly",
        priority: route === "" ? 1.0 : 0.8,
        alternates: { languages },
      });
    }
  }

  return entries;
}
