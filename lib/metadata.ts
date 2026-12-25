import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { PAGES, SITE, type PageKey } from "@/content/site";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

const OG_LOCALE: Record<Locale, string> = { en: "en_US", es: "es_AR" };

export const pageUrl = (page: PageKey, locale: Locale) =>
  new URL(getPathname({ href: PAGES[page], locale }), SITE.url).toString().replace(/\/$/, "");

export const alternates = (page: PageKey) => ({
  ...Object.fromEntries(routing.locales.map((l) => [l, pageUrl(page, l)])),
  "x-default": pageUrl(page, routing.defaultLocale),
});

export async function pageMetadata(page: PageKey): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations(`meta.${page}`);
  const title = t("title"), description = t("description"), url = pageUrl(page, locale);
  const image = { url: `/og/${locale}/${page}.png`, width: 1200, height: 630, alt: title };
  return {
    metadataBase: new URL(SITE.url),
    title,
    description,
    manifest: "/site.webmanifest",
    alternates: { canonical: url, languages: alternates(page) },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE.name,
      images: [image],
      locale: OG_LOCALE[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      type: page in { "fire-calendar": 1, "basin-explorer": 1 } ? "article" : "website",
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
