import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  // A shared link opens in the language it names: no header sniffing, no cookie.
  localeDetection: false,
  localeCookie: false,
  // hreflang lives in each page's metadata.
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];
