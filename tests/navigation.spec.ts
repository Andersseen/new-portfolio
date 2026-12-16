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
    // The 308 to /uk is configured in vercel.json, so locally /ua is a plain 404.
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
