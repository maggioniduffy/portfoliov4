import { useLocale, useTranslations } from "next-intl";
import { PAGES, type PageKey } from "@/content/site";
import { getPathname, Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { LanguageSwitch } from "./LanguageSwitch";

export type PortfolioTheme = "geo" | "software";

const ICONS = {
  geo: (
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M3 20c3-2 5-8 11-8s8 5 11 4M5 14c3-2 5-6 9-6s6 3 9 3" />
    </svg>
  ),
  software: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5" />
    </svg>
  ),
};

/** The same page in the other language. */
export function OtherLanguage({ page }: { page: PageKey }) {
  const locale = useLocale(), t = useTranslations("common");
  const other = routing.locales.find((l) => l !== locale)!;
  return <LanguageSwitch href={getPathname({ href: PAGES[page], locale: other })} lang={other} name={t("otherLanguage")} />;
}

interface Props {
  theme: PortfolioTheme;
  page: PageKey;
  /** Links to sections, for wide screens. The last one is the main one. */
  links: { href: string; label: string }[];
}

export function Header({ theme, page, links }: Props) {
  const t = useTranslations("common");
  return (
    <header className="header">
      <div className="wrap">
        <Link className="brand" href="/" aria-label={t("brandLabel")}>
          {ICONS[theme]}
          <span>{t("brand")}</span>
        </Link>
        <nav aria-label={t("nav")}>
          <div className="header-end">
            <OtherLanguage page={page} />
            <div className="switch" role="group" aria-label={t("portfolios")}>
              <Link href="/geo" aria-current={page === "geo" ? "page" : theme === "geo" ? "true" : undefined}>
                {t("geospatial")}
              </Link>
              <Link href="/software" aria-current={page === "software" ? "page" : undefined}>
                {t("software")}
              </Link>
            </div>
            {links.map((l, i) => (
              <Link key={l.href} className={`pill wide-only ${i === links.length - 1 ? "solid" : ""}`} href={l.href}>
                {l.label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
