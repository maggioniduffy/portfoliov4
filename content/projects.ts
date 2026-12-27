import type { Locale } from "@/i18n/routing";
import type { StaticImageData } from "next/image";
import basin from "@/public/projects/basin.webp";
import colchoncitoEn from "@/public/projects/colchoncito-en.webp";
import colchoncitoEs from "@/public/projects/colchoncito-es.webp";
import fireEn from "@/public/projects/fire-en.webp";
import fireEs from "@/public/projects/fire-es.webp";
import flowsimEn from "@/public/projects/flowsim-en.webp";
import flowsimEs from "@/public/projects/flowsim-es.webp";
import kkFilters from "@/public/projects/kk-filters.webp";
import kkMap from "@/public/projects/kk-map.webp";
import kkSpot from "@/public/projects/kk-spot.webp";
import rainfall from "@/public/projects/rainfall.webp";
import thingtecaEn from "@/public/projects/thingteca-en.png";
import thingtecaEs from "@/public/projects/thingteca-es.png";
import vivacEn from "@/public/projects/vivac-en.webp";
import vivacEs from "@/public/projects/vivac-es.webp";
import type { CaseStudySlug } from "./site";
import type { GeoChapterId } from "./views";

type ByLocale<T> = Record<Locale, T>;
const both = <T,>(v: T): ByLocale<T> => ({ en: v, es: v });

/* ---- Geospatial portfolio ---- */


export interface GeoChapter {
  id: GeoChapterId;
  /** Main link. */
  href?: ByLocale<string>;
  code?: string;
  caseStudy?: CaseStudySlug;
  image?: Record<Locale, StaticImageData>;
  /** Technology names, shown when the copy has no tags of its own. */
  stack?: readonly string[];
}

export const GEO_CHAPTERS: readonly GeoChapter[] = [
  { id: "intro" },
  { id: "neuquen" },
  { id: "rainfall", href: both("https://clima-nqn-web.faustino-maggioni.workers.dev"), image: both(rainfall) },
  {
    id: "flowsim",
    href: { en: "https://flowsim-five.vercel.app/viewer?lang=en", es: "https://flowsim-five.vercel.app/viewer?lang=es" },
    code: "https://github.com/maggioniduffy/flowsim",
    image: { en: flowsimEn, es: flowsimEs },
  },
  {
    id: "basin",
    href: both("https://basinexplorer.vercel.app/rionegro"),
    code: "https://github.com/maggioniduffy/rionegro-basin-explorer",
    caseStudy: "basin-explorer",
    image: both(basin),
  },
  {
    id: "cordoba",
    href: both("https://basinexplorer.vercel.app/cordoba"),
    stack: ["Next.js", "MapLibre GL", "PMTiles", "DuckDB", "GDAL", "MongoDB", "Vitest", "Playwright"],
  },
  {
    id: "fire",
    href: both("https://fire-calendar.pages.dev/"),
    code: "https://github.com/maggioniduffy/fire-calendar",
    caseStudy: "fire-calendar",
    image: { en: fireEn, es: fireEs },
  },
  { id: "other" },
];

export const BASIN_FIGURES = { reaches: 8016, subbasins: 25 };

export const GEO_TOOLS = {
  geospatial: "MapLibre GL, PMTiles, GDAL, QGIS, DuckDB",
  data: "Python, SQL, PostgreSQL, Supabase, MongoDB",
  web: "TypeScript, React, Next.js, NestJS, WebGPU",
  delivery: "Docker, AWS, Vercel, GitHub Actions, Playwright, Vitest",
} as const;

/* ---- Software portfolio ---- */

export type SoftwareProjectId = "kkapp" | "thingteca" | "colchoncito" | "vivac";

export const SOFTWARE_PROJECTS = {
  kkapp: {
    href: both("https://kkapp.es/"),
    appStore: "https://apps.apple.com/ar/app/kkapp/id6790462163",
    googlePlay: "https://play.google.com/store/apps/details?id=com.fausmaggioni.mobile",
    code: "https://github.com/maggioniduffy/conpermiso",
    images: { kkFilters, kkMap, kkSpot },
    stack: ["Next.js", "TypeScript", "NestJS", "PostgreSQL"],
  },
  thingteca: {
    // One app under two names and domains: Thingteca in English, Cosateca in Spanish.
    href: { en: "https://thing.teca.plus/", es: "https://cosa.teca.plus/" },
    image: { en: thingtecaEn, es: thingtecaEs },
    stack: ["Next.js 16", "TypeScript", "Supabase", "React Flow", "Tailwind CSS", "Playwright"],
  },
  colchoncito: {
    href: both("https://colchoncito.vercel.app/"),
    code: "https://github.com/maggioniduffy/colchoncito",
    image: { en: colchoncitoEn, es: colchoncitoEs },
    stack: ["Next.js", "TypeScript", "Google Auth", "Vercel"],
  },
  vivac: {
    // The sample trip: it shows the whole product and saves nothing.
    href: both("https://vivac.faustino-maggioni.workers.dev/example"),
    image: { en: vivacEn, es: vivacEs },
    stack: ["JavaScript", "MapLibre GL", "Cloudflare Workers", "D1 (SQLite)"],
  },
} as const;

export const SOFTWARE_TOOLS = {
  frontend: "TypeScript, React, Next.js, Zustand, Tailwind CSS",
  backend: "NestJS, Node.js, PostgreSQL, Supabase, Python, Java",
  delivery: "Vercel, Docker, AWS, Playwright",
} as const;

/* ---- Case studies ---- */

export const CASE_STUDY_FACTS = {
  "basin-explorer": {
    name: "Basin Explorer",
    code: "https://github.com/maggioniduffy/rionegro-basin-explorer",
    core: ["Next.js", "TypeScript", "MapLibre GL", "PMTiles", "DuckDB", "GDAL", "MongoDB"],
    also: ["Zustand", "next-intl", "zod", "Tailwind CSS", "Vitest", "Playwright", "tippecanoe"],
  },
  "fire-calendar": {
    name: "Fire Calendar",
    code: "https://github.com/maggioniduffy/fire-calendar",
    core: ["Python 3.12", "pandas", "LightGBM", "FastAPI", "TypeScript", "React", "MapLibre GL"],
    also: ["uv", "Vitest", "Playwright", "GitHub Actions", "Cloudflare Pages"],
  },
} as const;
