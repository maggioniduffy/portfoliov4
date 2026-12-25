export const SITE = {
  url: "https://maggioniduffy.com",
  name: "Faustino Maggioni Duffy",
  email: "fausmaggioni5@gmail.com",
  github: "https://github.com/maggioniduffy",
  linkedin: "https://www.linkedin.com/in/maggioniduffy/",
} as const;

export const CASE_STUDIES = ["fire-calendar", "basin-explorer"] as const;
export type CaseStudySlug = (typeof CASE_STUDIES)[number];

/** Every page that has its own metadata and Open Graph image. */
export const PAGES = {
  welcome: "/",
  geo: "/geo",
  software: "/software",
  "fire-calendar": "/projects/fire-calendar",
  "basin-explorer": "/projects/basin-explorer",
} as const;
export type PageKey = keyof typeof PAGES;
