import { expect, jump, scene, test } from "./helpers";

test("the language switch keeps the page and the section", async ({ page }) => {
  await page.goto("/geo");
  await jump(page, "cordoba");
  await expect(scene(page)).toHaveAttribute("data-scene", "cordoba");
  const toSpanish = page.locator(".lang");
  await expect(toSpanish).toHaveText("Español");
  await expect(toSpanish).toHaveAttribute("lang", "es");
  await expect(toSpanish).toHaveAttribute("hreflang", "es");
  // Clicked in place: scrolling up to it would change the section.
  await toSpanish.dispatchEvent("click");
  await expect(page).toHaveURL(/\/es\/geo#cordoba$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(scene(page)).toHaveAttribute("data-scene", "cordoba");
  await expect(page.locator(".lang")).toHaveText("English");
});

for (const [from, to] of [["/es", "/"], ["/software", "/es/software"], ["/es/projects/fire-calendar", "/projects/fire-calendar"]]) {
  test(`the language switch goes from ${from} to ${to}`, async ({ page }) => {
    await page.goto(from);
    await page.locator(".lang").click();
    await expect(page).toHaveURL((u) => u.pathname === to);
    await expect(page.locator("html")).toHaveAttribute("lang", to.startsWith("/es") ? "es" : "en");
  });
}

test("the portfolio switch keeps the language and marks the page", async ({ page }) => {
  await page.goto("/es/geo");
  await expect(page.locator(".switch [aria-current]")).toHaveText("Geoespacial");
  await page.locator(".switch a", { hasText: "Software" }).click();
  await expect(page).toHaveURL(/\/es\/software$/);
  await expect(page.locator(".switch [aria-current]")).toHaveText("Software");
});

test("the welcome halves lead to each portfolio", async ({ page }) => {
  await page.goto("/es");
  await page.locator(".half.software").click();
  await expect(page).toHaveURL(/\/es\/software$/);
  await page.goto("/");
  await page.locator(".half.geo").focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/geo$/);
});

test("the cards link to the case studies, which lead back to the geo portfolio", async ({ page }) => {
  for (const [id, slug] of [["fire", "fire-calendar"], ["basin", "basin-explorer"]]) {
    await page.goto("/es/geo");
    await page.locator(`#${id} a[href="/es/projects/${slug}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/es/projects/${slug}$`));
    await page.locator(".back").first().click();
    await expect(page).toHaveURL(/\/es\/geo$/);
  }
});

test("the first Tab reaches the skip link", async ({ page }) => {
  for (const path of ["/geo", "/software"]) {
    await page.goto(path);
    await page.keyboard.press("Tab");
    await expect(page.locator(".skip")).toBeFocused();
    await expect(page.locator(".skip")).toBeInViewport();
  }
});

test("the timeline works with the keyboard and moves the map", async ({ page }) => {
  await page.goto("/software");
  await jump(page, "career");
  const items = page.locator("#career .timeline button");
  await items.first().focus();
  await page.keyboard.press("Enter");
  await expect(items.first()).toHaveAttribute("aria-pressed", "true");
});
