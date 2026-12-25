import { useTranslations } from "next-intl";
import { ROLES } from "@/content/roles";
import type { PortfolioTheme } from "./Header";
import { Timeline } from "./Timeline";

/** Timeline heading, key and bars, with the roles that belong to this portfolio. */
export function Career({ theme, title, years, children }: { theme: PortfolioTheme; title: string; years: string[]; children?: React.ReactNode }) {
  const t = useTranslations();
  return (
    <>
      <div className="timeline-head">
        <h2>{title}</h2>
        <p className="key">
          <span>
            <i />
            {t("common.work")}
          </span>
          <span className="study">
            <i />
            {t("common.study")}
          </span>
        </p>
      </div>
      {children}
      <Timeline
        label={t("common.timeline")}
        previous={t("common.previousRole")}
        next={t("common.nextRole")}
        years={years}
        roles={ROLES.filter((r) => r[theme]).map(({ id, kind, months }) => ({
          id,
          kind,
          months,
          title: t(`roles.${id}.title`),
          org: t(`roles.${id}.org`),
          text: t(`roles.${id}.text`),
        }))}
      />
    </>
  );
}
