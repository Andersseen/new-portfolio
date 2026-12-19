import { test, expect } from "@playwright/test";

test.describe("language navigation", () => {
  test("each locale has its own URL and <html lang>", async ({ page }) => {
    for (const [path, lang] of [
      ["/", "en"],
      ["/es", "es"],
      ["/uk", "uk"],
    ] as const) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator("#portfolio-grid")).toBeVisible();
    }
  });

  test("legacy /ua URLs are not served as a page", async ({ page }) => {
    // The 301 to /uk lives in public/_redirects (Cloudflare), so in the dev server /ua is a plain 404.
    await page.goto("/ua");
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  });

  test("the language menu switches the URL", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    await page.getByTestId("language-trigger").click();
    await page.getByTestId("switch-uk").click();
    await expect(page).toHaveURL(/\/uk$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "uk");
    await expect(page.locator("#portfolio-grid")).toBeVisible();

    await page.getByTestId("language-trigger").click();
    await page.getByTestId("switch-es").click();
    await expect(page).toHaveURL(/\/es$/);

    await page.getByTestId("language-trigger").click();
    await page.getByTestId("switch-en").click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page).not.toHaveURL(/\/en\/?$/);
  });
});

test.describe("navbar while scrolled", () => {
  const navBackground = (page: import("@playwright/test").Page) =>
    page.locator("nav").evaluate((el) => getComputedStyle(el).backgroundColor);

  test("stays solid and visible while the language menu is open and after switching", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await page.goto("/es");
    await page.waitForLoadState("networkidle");
    await page.mouse.move(300, 300);
    await page.mouse.wheel(0, 500);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
    const solid = await navBackground(page);
    expect(solid).not.toBe("rgba(0, 0, 0, 0)");

    // The menu pins <html> (position: fixed), which reports scrollY 0: the bar must not
    // fall back to its transparent top-of-page look.
    await page.getByTestId("language-trigger").click();
    await expect(page.getByTestId("switch-en")).toBeVisible();
    await page.waitForTimeout(450);
    expect(await navBackground(page)).not.toBe("rgba(0, 0, 0, 0)");

    await page.getByTestId("switch-en").click();
    await expect(page).toHaveURL(/\/$/);
    await page.waitForTimeout(900);

    expect(await page.locator("nav").evaluate((el) => el.getBoundingClientRect().top)).toBe(0);
    // The reader is put back where they were, and the bar keeps its solid state.
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
    expect(await navBackground(page)).not.toBe("rgba(0, 0, 0, 0)");
  });
});
