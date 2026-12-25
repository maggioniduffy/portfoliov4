import type { Metadata, Viewport } from "next";
import { useTranslations } from "next-intl";
import { OtherLanguage } from "@/components/shared/Header";
import { PauseButton } from "@/components/shared/PauseButton";
import { WelcomeScene } from "@/components/welcome/WelcomeScene";
import { SITE } from "@/content/site";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/metadata";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("welcome");
export const viewport: Viewport = { themeColor: "#e6ece3" };

const PERSON = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE.name,
  url: SITE.url,
  sameAs: [SITE.github, SITE.linkedin],
};

const Arrow = () => (
  <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M1 6h13M9.5 1.5L14 6l-4.5 4.5" />
  </svg>
);

export default function WelcomePage() {
  const t = useTranslations("welcome"), c = useTranslations("common");
  return (
    <div className="welcome" data-theme="welcome">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />
      <div className="welcome-blue" />
      <WelcomeScene />
      <header className="welcome-header">
        <h1>{c("name")}</h1>
        <p>{t("subtitle")}</p>
      </header>
      <main>
        <Link className="half geo" href="/geo">
          <h2>{c("geospatial")}</h2>
          <p>{t("geoText")}</p>
          <span className="go">
            {t("geoCta")} <Arrow />
          </span>
        </Link>
        <Link className="half software" href="/software">
          <h2>{c("software")}</h2>
          <p>{t("softwareText")}</p>
          <span className="go">
            {t("softwareCta")} <Arrow />
          </span>
        </Link>
      </main>
      <nav className="welcome-controls" aria-label={c("language")}>
        <OtherLanguage page="welcome" />
        <PauseButton iconOnly pause={c("pauseMotion")} play={c("playMotion")} />
      </nav>
    </div>
  );
}
