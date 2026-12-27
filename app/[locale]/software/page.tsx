import type { Metadata, Viewport } from "next";
import Image from "next/image";
import { useLocale, useMessages, useTranslations } from "next-intl";
import { Career } from "@/components/shared/Career";
import { Header } from "@/components/shared/Header";
import { PauseButton } from "@/components/shared/PauseButton";
import { Chapter, Chips, CursorRing, Kit, Label, Out, Rule } from "@/components/shared/ui";
import { CopyEmail } from "@/components/software/CopyEmail";
import { Layers } from "@/components/software/Layers";
import { SoftwareScene } from "@/components/software/SoftwareScene";
import { Stage } from "@/components/software/Stage";
import { SOFTWARE_PROJECTS as P, SOFTWARE_TOOLS } from "@/content/projects";
import { SITE } from "@/content/site";
import { Link } from "@/i18n/navigation";
import { mono } from "@/lib/font-mono";
import { pageMetadata } from "@/lib/metadata";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("software");
export const viewport: Viewport = { themeColor: "#eef2ff" };

const INLINE = "(max-width: 900px) calc(100vw - 80px), 1px";
const INLINE_PHONE = "(max-width: 900px) 30vw, 1px";

export default function SoftwarePage() {
  const t = useTranslations("software"), c = useTranslations("common");
  const locale = useLocale(), copy = useMessages().software;
  const { kkFilters, kkMap, kkSpot } = P.kkapp.images;
  const tools = Object.keys(SOFTWARE_TOOLS) as (keyof typeof SOFTWARE_TOOLS)[];

  return (
    <div className={`page ${mono.variable}`} data-theme="software">
      <a className="pill solid skip" href="#kkapp">
        {t("skip")}
      </a>
      <SoftwareScene layerNames={copy.how.layers.map((l) => l.name)} />
      <Header
        theme="software"
        page="software"
        links={[
          { href: "/software#kkapp", label: t("nav.work") },
          { href: "/software#career", label: t("nav.career") },
          { href: "/software#contact", label: c("contact") },
        ]}
      />
      <main>
        <section className="software-hero" id="top">
          <div className="wrap" data-quiet>
            <p className="who">
              <b>{c("name")}</b>, {t("hero.role")}
            </p>
            <h1>{t("hero.title")}</h1>
            <p className="lead">{t("hero.lead")}</p>
            <div className="pills">
              <a className="pill solid" href="#kkapp">
                {t("hero.cta")}
              </a>
              <a className="pill" href={`mailto:${SITE.email}`}>
                {c("emailMe")}
              </a>
            </div>
          </div>
        </section>
        <Stage />

        <div className="story">
          <Chapter id="how">
            <Label num="01">{t("how.label")}</Label>
            <Rule theme="software" />
            <h2>{t("how.title")}</h2>
            <p>{t("how.body")}</p>
            <Layers layers={copy.how.layers} />
          </Chapter>

          <Chapter id="kkapp">
            <Label num="02">{t("kkapp.label")}</Label>
            <Rule theme="software" />
            <h2>{t("kkapp.title")}</h2>
            <div className="inline-shot phones">
              <Image src={kkFilters} alt={t("alt.kkFilters")} sizes={INLINE_PHONE} />
              <Image src={kkMap} alt={t("alt.kkMap")} sizes={INLINE_PHONE} />
              <Image src={kkSpot} alt={t("alt.kkSpot")} sizes={INLINE_PHONE} />
            </div>
            <p>{t("kkapp.body")}</p>
            <Chips items={P.kkapp.stack} />
            <blockquote className="quote">
              <p>“{t("kkapp.quote")}”</p>
              <cite>{t("kkapp.quoteBy")}</cite>
            </blockquote>
            <div className="pills">
              <Out solid href={P.kkapp.appStore}>
                App Store
              </Out>
              <Out href={P.kkapp.googlePlay}>Google Play</Out>
              <Out href={P.kkapp.href[locale]}>{t("kkapp.web")}</Out>
              <Out href={P.kkapp.code}>{t("kkapp.code")}</Out>
            </div>
          </Chapter>

          {(["thingteca", "colchoncito", "vivac"] as const).map((id, i) => {
            const project = P[id];
            return (
              <Chapter key={id} id={id}>
                <Label num={`0${i + 3}`}>{t(`${id}.label`)}</Label>
                <Rule theme="software" />
                <h2>{t(`${id}.title`)}</h2>
                <div className="inline-shot">
                  <Image src={project.image[locale]} alt={t(`alt.${id}`)} sizes={INLINE} />
                </div>
                <p>{t(`${id}.body`)}</p>
                <Chips items={project.stack} />
                <div className="pills">
                  <Out solid href={project.href[locale]}>
                    {t(`${id}.cta`)}
                  </Out>
                  {"code" in project && <Out href={project.code}>{t("kkapp.code")}</Out>}
                </div>
              </Chapter>
            );
          })}

          <Chapter id="maps">
            <Label num="06">{t("maps.label")}</Label>
            <Rule theme="software" />
            <h2>{t("maps.title")}</h2>
            <p>{t("maps.body")}</p>
            <div className="pills">
              <Link className="pill solid" href="/geo">
                {t("maps.cta")}
              </Link>
            </div>
          </Chapter>

          <Chapter id="career" full>
            <Career theme="software" title={t("career.title")} years={["2019", t("career.today")]} />
          </Chapter>

          <Chapter id="stack">
            <Label num="07">{t("stack.label")}</Label>
            <Rule theme="software" />
            <h2>{t("stack.title")}</h2>
            <Kit
              rows={[
                ...tools.map((k) => ({ name: t(`stackGroups.${k}`), text: SOFTWARE_TOOLS[k] })),
                { name: t("stack.certified"), text: t("stack.certifiedText") },
              ]}
            />
          </Chapter>

          <section className="chapter" id="contact">
            <div className="wrap">
              <div className="w-fit max-w-full" data-quiet>
                <h2>{t("contact.title")}</h2>
                <a className="software-mail" data-gust href={`mailto:${SITE.email}`}>
                  {SITE.email}
                </a>
                <div className="pills">
                  <CopyEmail email={SITE.email} labels={{ copy: c("copyEmail"), copied: c("copied"), failed: c("copyFailed") }} />
                  <Out href={SITE.linkedin}>LinkedIn</Out>
                  <Out href={SITE.github}>GitHub</Out>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
      <div className="hud">
        <PauseButton className="pill" pause={c("pauseMotion")} play={c("playMotion")} />
      </div>
      <CursorRing />
    </div>
  );
}
