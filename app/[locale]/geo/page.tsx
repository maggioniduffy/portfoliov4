import type { Metadata, Viewport } from "next";
import { useFormatter, useLocale, useMessages, useTranslations } from "next-intl";
import { Blow } from "@/components/geo/Blow";
import { GeoScene } from "@/components/geo/GeoScene";
import { Place } from "@/components/geo/Place";
import { Career } from "@/components/shared/Career";
import { Header } from "@/components/shared/Header";
import { PauseButton } from "@/components/shared/PauseButton";
import { Chapter, Chips, CursorRing, Kit, Label, Out, Rule, Shot } from "@/components/shared/ui";
import { BASIN_FIGURES, GEO_CHAPTERS, GEO_TOOLS } from "@/content/projects";
import { ROLES } from "@/content/roles";
import { SITE } from "@/content/site";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/metadata";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("geo");
export const viewport: Viewport = { themeColor: "#eef1ec" };

export default function GeoPage() {
  const t = useTranslations("geo"), c = useTranslations("common"), r = useTranslations("roles");
  const locale = useLocale(), format = useFormatter(), copy = useMessages().geo;
  // Spanish leaves four-digit numbers ungrouped unless asked.
  const number = (n: number) => format.number(n, { useGrouping: "always" as unknown as boolean });
  const tools = Object.keys(GEO_TOOLS) as (keyof typeof GEO_TOOLS)[];

  return (
    <div className="page" data-theme="geo">
      <a className="pill solid skip" href="#intro">
        {t("skip")}
      </a>
      <GeoScene
        places={{
          top: t("intro.view"),
          intro: t("intro.view"),
          neuquen: t("neuquen.view"),
          rainfall: t("rainfall.view"),
          flowsim: t("flowsim.view"),
          basin: t("basin.view"),
          cordoba: t("cordoba.view"),
          fire: t("fire.view"),
          other: t("other.view"),
          path: t("path.view"),
          tools: t("tools.view"),
          contact: c("contact"),
        }}
        rolePlaces={Object.fromEntries(ROLES.map(({ id }) => [id, r(`${id}.org`)]))}
      />
      <Header
        theme="geo"
        page="geo"
        links={[
          { href: "/geo#intro", label: t("nav.projects") },
          { href: "/geo#path", label: t("nav.path") },
          { href: "/geo#contact", label: c("contact") },
        ]}
      />
      <main>
        <section className="geo-hero" id="top">
          <canvas className="contours" data-contours aria-hidden="true" />
          <div className="wrap">
            <div className="enter" data-quiet>
              <p className="label">
                <b>{c("name")}</b>
                <span>{t("hero.role")}</span>
              </p>
              <h1>{t("hero.title")}</h1>
              <p className="lead">{t("hero.lead")}</p>
              <div className="pills">
                <a className="pill solid" href="#intro">
                  {t("hero.cta")}
                </a>
                <a className="pill" href={`mailto:${SITE.email}`}>
                  {c("emailMe")}
                </a>
              </div>
            </div>
          </div>
        </section>

        <div className="story">
          {GEO_CHAPTERS.map(({ id, href, code, caseStudy, image, stack }, i) => {
            const text = copy[id], url = href?.[locale];
            const tags = "tags" in text ? text.tags : stack;
            return (
              <Chapter key={id} id={id}>
                <Label num={String(i + 1).padStart(2, "0")}>{text.label}</Label>
                <Rule theme="geo" />
                <Blow>{text.title}</Blow>
                {url && image && <Shot href={url} image={image[locale]} label={copy.shots[id as keyof typeof copy.shots]} />}
                <p>{text.body}</p>
                {id === "basin" && (
                  <>
                    <dl className="figures">
                      <div>
                        <dt>{t("basin.reaches")}</dt>
                        <dd>{number(BASIN_FIGURES.reaches)}</dd>
                      </div>
                      <div>
                        <dt>{t("basin.subbasins")}</dt>
                        <dd>{number(BASIN_FIGURES.subbasins)}</dd>
                      </div>
                    </dl>
                    <p>{t("basin.search")}</p>
                  </>
                )}
                {tags && <Chips items={tags} />}
                {"cta" in text && (
                  <div className="pills">
                    {url ? (
                      <Out solid href={url}>
                        {text.cta}
                      </Out>
                    ) : (
                      <Link className="pill solid" href="/software">
                        {text.cta}
                      </Link>
                    )}
                    {caseStudy && (
                      <Link className="pill" href={`/projects/${caseStudy}`}>
                        {c("caseStudy")}
                      </Link>
                    )}
                    {code && <Out href={code}>{c("code")}</Out>}
                  </div>
                )}
              </Chapter>
            );
          })}

          <Chapter id="path" full>
            <Career theme="geo" title={t("path.title")} years={["2019", "2021", "2023", "2025", "2026"]}>
              <Rule theme="geo" />
            </Career>
          </Chapter>

          <Chapter id="tools">
            <h2>{t("tools.title")}</h2>
            <Rule theme="geo" />
            <Kit rows={tools.map((k) => ({ name: t(`tools.${k}`), text: GEO_TOOLS[k] }))} />
          </Chapter>

          <section className="geo-contact" id="contact">
            <div className="wrap">
              <div className="w-fit max-w-full" data-quiet>
                <h2>{t("contact.title")}</h2>
                <p className="mt-3">{t("contact.body")}</p>
                <a className="geo-mail" data-gust href={`mailto:${SITE.email}`}>
                  {SITE.email}
                </a>
                <div className="pills">
                  <Out href={SITE.linkedin}>LinkedIn</Out>
                  <Out href={SITE.github}>GitHub</Out>
                  <Link className="pill" href="/software">
                    {t("contact.softwareLink")}
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
      <footer className="footer">
        <div className="wrap">
          <span>{t("place")}</span>
          <span>{t("footer")}</span>
        </div>
      </footer>
      <div className="hud">
        <Place initial={t("intro.view")} />
        <PauseButton className="pill" pause={t("pause")} play={t("play")} />
      </div>
      <CursorRing />
    </div>
  );
}
