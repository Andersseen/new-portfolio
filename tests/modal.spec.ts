import { test, expect, type Page } from "@playwright/test";

const IDS = ["projects", "community", "design", "social", "services", "stack", "articles"] as const;

/** The visible surface. Volt puts `role="dialog"` on a full-screen element around it. */
const surface = (page: Page) => page.getByRole("dialog").locator("[data-volt-dialog-content]");

async function home(page: Page, path = "/") {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

test.describe("modal loading state", () => {
  test("the skeleton is visible from the first frames while the details load", async ({ page }) => {
    // Hold the lazy details chunk back so the loading state lasts long enough to inspect.
    await page.route(/modal-details/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.continue();
    });
    await home(page);

    await page.getByTestId("portfolio-card-projects").click();

    const skeleton = page.getByTestId("modal-skeleton");
    await expect(skeleton).toBeVisible();
    // Nothing above the skeleton may hide it (this used to sit under an opacity: 0 wrapper).
    const opacity = await skeleton.evaluate((el) => {
      let value = 1;
      for (let node: Element | null = el; node; node = node.parentElement) {
        value *= Number(getComputedStyle(node).opacity);
      }
      return value;
    });
    expect(opacity).toBeGreaterThan(0.99);
    const box = await skeleton.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThan(150);
    await expect(surface(page)).toHaveAttribute("aria-busy", "true");

    await expect(page.getByRole("link", { name: "Falcotech" })).toBeVisible();
    await expect(skeleton).toHaveCount(0);
    await expect(surface(page)).not.toHaveAttribute("aria-busy", "true");
  });
});

test.describe("modal size", () => {
  for (const id of IDS) {
    test(`${id}: the dialog is sized to its content, with no empty area`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 1000 });
      await home(page);
      await page.getByTestId(`portfolio-card-${id}`).click();
      const dialog = surface(page);
      await expect(dialog).toBeVisible();
      await expect(dialog).not.toHaveAttribute("aria-busy", "true");
      await page.waitForTimeout(1200); // flight, reveal and the height follow-up

      const gap = await dialog.evaluate((el) => {
        const body = el.querySelector<HTMLElement>(".overflow-y-auto");
        if (!body) return Number.POSITIVE_INFINITY;
        const last = body.lastElementChild as HTMLElement | null;
        const bottom = (last ?? body).getBoundingClientRect().bottom;
        // Empty space between the last piece of content and the dialog's bottom edge.
        return el.getBoundingClientRect().bottom - bottom;
      });
      // Padding only (24px) plus a margin for rounding; a fixed-height dialog left 300px+ here.
      expect(gap).toBeLessThan(80);
    });
  }
});

test.describe("modal surfaces", () => {
  test("design cards use the surface token, not a tinted mix", async ({ page }) => {
    await home(page);
    await page.getByTestId("portfolio-card-design").click();
    const card = page.locator("volt-card").first();
    await expect(card).toBeVisible();

    const { cardColor, surfaceColor } = await card.evaluate((el) => {
      const probe = document.createElement("div");
      probe.style.backgroundColor = "var(--surface)";
      document.body.append(probe);
      const surfaceColor = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return { cardColor: getComputedStyle(el).backgroundColor, surfaceColor };
    });
    expect(cardColor).toBe(surfaceColor);
  });
});

test.describe("contact form states", () => {
  test("shows a sending state, then an error, and is editable again after", async ({ page }) => {
    await page.route("/api/send-email", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      await route.fulfill({ status: 500, contentType: "application/json", body: '{"error":"x"}' });
    });
    await home(page);
    await page.getByTestId("portfolio-card-social").click();
    const form = page.getByTestId("social-contact-form");
    await form.locator('input[name="name"]').fill("Ada");
    await form.locator('input[name="email"]').fill("ada@example.com");
    await form.locator('textarea[name="message"]').fill("Hello there");
    await form.locator('button[type="submit"]').click();

    await expect(form).toHaveAttribute("aria-busy", "true");
    await expect(form.locator('input[name="name"]')).toBeDisabled();
    await expect(page.getByTestId("social-contact-error").locator("p")).toBeVisible();
    await expect(form.locator('input[name="name"]')).toBeEnabled();
    await expect(form.locator('input[name="name"]')).toHaveValue("Ada");
  });
});
