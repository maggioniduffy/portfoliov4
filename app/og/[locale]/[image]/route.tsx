import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { CASE_STUDY_FACTS } from "@/content/projects";
import { PAGES, SITE, type PageKey } from "@/content/site";
import { routing, type Locale } from "@/i18n/routing";
import { slabStack, stippledGlobe } from "@/lib/og-art";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () =>
  routing.locales.flatMap((locale) => Object.keys(PAGES).map((p) => ({ locale, image: `${p}.png` })));

const SIZE = { width: 1200, height: 630 };
const GREEN = { bg: "#EEF1EC", ink: "#1E2B22", body: "#33443A", tag: "#2E6B3F" };
const BLUE = { bg: "#EEF2FF", ink: "#101B4A", body: "#33407A", tag: "#2A3FB5" };

const font = (name: string) => readFile(path.join(process.cwd(), "assets/og", name));

export async function GET(_: Request, { params }: { params: Promise<{ locale: string; image: string }> }) {
  const { locale: l, image } = await params;
  const locale = l as Locale, page = image.replace(/\.png$/, "") as PageKey;
  const t = await getTranslations({ locale });
  const [heading, body] = await Promise.all([font("instrument-heading.ttf"), font("instrument-body.ttf")]);
  const options = {
    ...SIZE,
    fonts: [
      { name: "Heading", data: heading, weight: 600 as const },
      { name: "Body", data: body, weight: 400 as const },
    ],
  };

  if (page === "welcome")
    return new ImageResponse(
      (
        <div style={{ display: "flex", width: "100%", height: "100%", fontFamily: "Body", position: "relative" }}>
          <div style={{ display: "flex", width: 600, height: 630, background: "#E6ECE3" }} />
          <div style={{ display: "flex", width: 600, height: 630, background: "#E3E9FF" }} />
          <Art src={stippledGlobe()} left={210} top={96} size={360} />
          <Art src={slabStack()} left={745} top={86} size={380} />
          <div style={{ position: "absolute", left: 56, top: 48, fontFamily: "Heading", fontSize: 40, letterSpacing: -1, color: "#1B2620" }}>{SITE.name}</div>
          <div style={{ position: "absolute", left: 56, bottom: 48, fontFamily: "Heading", fontSize: 92, letterSpacing: -3, color: "#1B2620" }}>{t("common.geospatial")}</div>
          <div style={{ position: "absolute", left: 656, bottom: 48, fontFamily: "Heading", fontSize: 92, letterSpacing: -3, color: "#101B4A" }}>{t("common.software")}</div>
        </div>
      ),
      options,
    );

  const c = page === "software" ? BLUE : GREEN;
  const text =
    page === "geo"
      ? { tag: t("geo.hero.role"), title: t("geo.hero.title") }
      : page === "software"
        ? { tag: t("software.hero.role"), title: t("software.hero.title") }
        : {
            tag: t(page === "fire-calendar" ? "caseStudies.fireCalendar.label" : "caseStudies.basinExplorer.label"),
            title: CASE_STUDY_FACTS[page].name,
          };
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: c.bg, fontFamily: "Body", position: "relative" }}>
        <Art src={page === "software" ? slabStack() : stippledGlobe(true)} left={690} top={75} size={480} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", width: 720, padding: "56px 0 56px 64px" }}>
          <div style={{ fontFamily: "Heading", fontSize: 30, color: c.tag }}>{SITE.name}</div>
          <div style={{ fontSize: 28, color: c.body, marginTop: 4 }}>{text.tag}</div>
          <div style={{ fontFamily: "Heading", fontSize: text.title.length > 30 ? 76 : 104, lineHeight: 0.98, letterSpacing: -3, color: c.ink, marginTop: 24 }}>{text.title}</div>
        </div>
      </div>
    ),
    options,
  );
}

const Art = ({ src, left, top, size }: { src: string; left: number; top: number; size: number }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt="" width={size} height={size} style={{ position: "absolute", left, top }} />
);
