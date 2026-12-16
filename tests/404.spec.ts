import { test, expect } from "@playwright/test";

test.describe("404 page", () => {
  test("renders a custom not-found page for unknown paths", async ({ page }) => {
    await page.goto("/nonexistent/");
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
    await expect(page.locator("main a[href='/']")).toBeVisible();
  });

  test("keeps the locale on the way home", async ({ page }) => {
    await page.goto("/es/nada-aqui");
    await page.waitForLoadState("networkidle");

    await expect(page.locator("main a[href='/es']")).toBeVisible();
  });
});
