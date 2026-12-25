import type { MetadataRoute } from "next";
import { PAGES, type PageKey } from "@/content/site";
import { routing } from "@/i18n/routing";
import { alternates, pageUrl } from "@/lib/metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  return (Object.keys(PAGES) as PageKey[]).flatMap((page) =>
    routing.locales.map((locale) => ({ url: pageUrl(page, locale), alternates: { languages: alternates(page) } })),
  );
}
