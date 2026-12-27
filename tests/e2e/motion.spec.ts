import type { Page } from "@playwright/test";
import { expect, frames, jump, scene, test } from "./helpers";

const SECTIONS = {
  "/geo": ["intro", "neuquen", "rainfall", "flowsim", "basin", "cordoba", "fire", "other", "path", "tools", "contact"],
  "/software": ["how", "kkapp", "thingteca", "colchoncito", "vivac", "maps", "career", "stack", "contact"],
};

for (const [path, ids] of Object.entries(SECTIONS)) {
  test(`${path}: the scene follows the section after fast jumps`, async ({ page }) => {
    await page.goto(path);
    await expect(scene(page)).toHaveAttribute("data-scene", "top");
    for (const id of [ids.at(-1)!, ids[0], ids.at(-2)!, ...ids]) {
      await jump(page, id);
      await expect(scene(page)).toHaveAttribute("data-scene", id);
    }
    // Several jumps in one go: only the last one counts.
    await page.evaluate((list) => {
      for (const id of list) document.getElementById(id)!.scrollIntoView({ block: "center", behavior: "instant" });
    }, [ids.at(-1)!, ids[0], ids[3]]);
    await expect(scene(page)).toHaveAttribute("data-scene", ids[3]);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await expect(scene(page)).toHaveAttribute("data-scene", "top");
  });
}

/** Pixels of the map canvas that read as river blue and as fire red. */
const colors = (page: Page) =>
  page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>('[data-canvas="map"]')!;
    const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    let blue = 0, red = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 60) continue;
      if (d[i + 2] - d[i] > 50) blue++;
      if (d[i] - d[i + 2] > 70) red++;
    }
    return { blue, red };
  });

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`the fire chapter draws fires and no rivers (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/geo");
    await jump(page, "basin");
    await expect.poll(async () => (await colors(page)).blue).toBeGreaterThan(200);
    expect((await colors(page)).red).toBe(0);
    await jump(page, "fire");
    await expect.poll(async () => (await colors(page)).red).toBeGreaterThan(200);
    await expect.poll(async () => (await colors(page)).blue).toBe(0);
    await page.waitForTimeout(800);
    expect((await colors(page)).blue).toBe(0);
  });
}

for (const path of ["/", "/geo", "/software"]) {
  test(`${path}: pause stops every frame, and lasts for the session`, async ({ page }) => {
    await page.goto(path);
    await expect.poll(() => frames(page, 300)).toBeGreaterThan(2);
    const button = page.locator(".pause:visible").first();
    await button.click();
    await page.waitForTimeout(400);
    expect(await frames(page)).toBe(0);

    await page.goto(path === "/geo" ? "/software" : "/geo");
    await page.waitForTimeout(800);
    expect(await frames(page)).toBe(0);
    await page.locator(".pause:visible").first().click();
    await expect.poll(() => frames(page, 300)).toBeGreaterThan(2);
  });
}

test("reduced motion shows still scenes that still follow the section", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [path, id] of [["/geo", "cordoba"], ["/software", "career"]]) {
    await page.goto(path);
    await jump(page, id);
    await expect(scene(page)).toHaveAttribute("data-scene", id);
    await page.waitForTimeout(500);
    expect(await frames(page)).toBe(0);
  }
});

test("leaving a page leaves no loop running", async ({ page, errors }) => {
  // A page without a scene of its own must fall silent after client-side navigation.
  await page.goto("/geo");
  await expect.poll(() => frames(page, 300)).toBeGreaterThan(2);
  for (const theme of ["geo", "software"]) {
    if (theme === "software") {
      await page.locator('.switch a[href="/software"]').click();
      await expect(page).toHaveURL(/\/software$/);
      await expect.poll(() => frames(page, 300)).toBeGreaterThan(2);
    }
    await page.locator(".brand").click();
    await expect(page.locator(".welcome")).toBeVisible();
    await expect(page.locator(".page")).toHaveCount(0);
    // Pausing stops the welcome engine; anything still running belongs to the page left behind.
    await page.locator(".welcome .pause").click();
    await page.waitForTimeout(400);
    expect(await frames(page)).toBe(0);
    await page.locator(".welcome .pause").click();
    await page.locator(".half.geo").click();
    await expect(page).toHaveURL(/\/geo$/);
  }
  expect(errors).toEqual([]);
});
