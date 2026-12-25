import { type Page, test as base } from "@playwright/test";

export const PATHS = ["/", "/geo", "/software", "/projects/fire-calendar", "/projects/basin-explorer"];
export const url = (locale: string, path: string) => (locale === "en" ? path : `/es${path === "/" ? "" : path}`);
export const ALL = ["en", "es"].flatMap((locale) => PATHS.map((path) => ({ locale, path, url: url(locale, path) })));

/** Jumps so that the section's middle is in the middle of the screen. */
export const jump = (page: Page, id: string) =>
  page.evaluate((i) => document.getElementById(i)!.scrollIntoView({ block: "center", behavior: "instant" }), id);

export const scene = (page: Page) => page.locator("canvas[data-scene]").first();

/** Animation frames that ran in `ms`. */
export const frames = async (page: Page, ms = 700) => {
  const count = () => page.evaluate(() => (window as unknown as { __frames: number }).__frames);
  const before = await count();
  await page.waitForTimeout(ms);
  return (await count()) - before;
};

export const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      await page.addInitScript(() => {
        const w = window as unknown as { __frames: number }, raf = window.requestAnimationFrame.bind(window);
        w.__frames = 0;
        window.requestAnimationFrame = (f) => raf((t) => (w.__frames++, f(t)));
      });
      await use(errors);
    },
    { auto: true },
  ],
});
export { expect } from "@playwright/test";
