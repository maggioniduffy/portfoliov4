import AxeBuilder from "@axe-core/playwright";
import { ALL, expect, test, url } from "./helpers";

for (const { locale, path, url: to } of ALL) {
  test(`${to} works, in ${locale}, with its metadata`, async ({ page, errors }) => {
    const res = await page.goto(to);
    expect(res!.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("h1")).toHaveCount(1);
    const abs = (l: string) => `https://maggioniduffy.com${url(l, path)}`.replace(/\/$/, "");
    const href = async (sel: string) => (await page.locator(sel).getAttribute("href"))!.replace(/\/$/, "");
    expect(await href('link[rel="canonical"]')).toBe(abs(locale));
    expect(await href('link[hreflang="en"]')).toBe(abs("en"));
    expect(await href('link[hreflang="es"]')).toBe(abs("es"));
    expect(await href('link[hreflang="x-default"]')).toBe(abs("en"));
    const og = new URL((await page.locator('meta[property="og:image"]').first().getAttribute("content"))!);
    expect((await page.request.get(og.pathname)).headers()["content-type"]).toBe("image/png");
    // Every image and engine has a chance to fail.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) {
        scrollTo({ top: y, behavior: "instant" });
        await new Promise((r) => setTimeout(r, 40));
      }
    });
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });

  test(`${to} has no serious accessibility issue`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(to);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => [v.id, v.nodes.map((n) => n.html)])).toEqual([]);
    }
  });

  for (const width of [320, 360, 390]) {
    test(`${to} fits ${width}px, with targets of 44px`, async ({ browser }) => {
      const page = await browser.newPage({ viewport: { width, height: 700 }, hasTouch: true, isMobile: true });
      await page.goto(to);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      // The timeline bars are narrower by design: the previous and next buttons do the same.
      const small = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("a, button:not(.ticks button)")].flatMap((el) => {
          const r = el.getBoundingClientRect();
          return !r.width || (r.width >= 43.9 && r.height >= 43.9) ? [] : [`${el.textContent || el.ariaLabel} ${r.width}x${r.height}`];
        }),
      );
      expect(small).toEqual([]);
      await page.close();
    });
  }
}

test("unknown pages answer 404 and /en redirects", async ({ request }) => {
  for (const p of ["/nope", "/es/nope", "/projects/nope", "/es/projects/nope"]) expect((await request.get(p)).status(), p).toBe(404);
  const res = await request.get("/en/geo", { maxRedirects: 0 });
  expect(res.status()).toBeGreaterThanOrEqual(300);
  expect(new URL(res.headers().location, "http://x").pathname).toBe("/geo");
});

test("the browser's language does not redirect", async ({ request }) => {
  const res = await request.get("/geo", { headers: { "accept-language": "es-AR" }, maxRedirects: 0 });
  expect(res.status()).toBe(200);
});

test("the sitemap lists every page and robots points to it", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const { url: to } of ALL) expect(xml).toContain(`https://maggioniduffy.com${to === "/" ? "" : to}`);
  expect(await (await request.get("/robots.txt")).text()).toContain("https://maggioniduffy.com/sitemap.xml");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the texts are there and visible", async ({ page }) => {
    await page.goto("/es/geo");
    await expect(page.locator("#basin h2")).toBeVisible();
    await expect(page.locator("#basin")).toContainText("8.016");
    await page.goto("/software");
    await expect(page.locator("#kkapp h2")).toBeVisible();
  });
});

test("the page's icons and manifest exist", async ({ page, request }) => {
  await page.goto("/es/geo");
  const links = await page.locator('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]').evaluateAll((all) => all.map((l) => (l as HTMLLinkElement).href));
  expect(links).toHaveLength(4);
  const manifest = await (await request.get("/site.webmanifest")).json();
  for (const url of [...links, ...manifest.icons.map((i: { src: string }) => i.src)]) expect((await request.get(url)).status(), url).toBe(200);
});
