import { expect, test, type Page } from "./fixtures";

async function open(page: Page, id: string) {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByTestId(`portfolio-card-${id}`).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator("[data-volt-dialog-content]")).not.toHaveAttribute("aria-busy", "true");
  await expect(page.getByTestId("modal-body")).toHaveCSS("pointer-events", "auto");
  return dialog;
}

test.describe("community tabs", () => {
  test("the thumb sits behind the active tab, and the dialog keeps its height", async ({ page }) => {
    const dialog = await open(page, "community");
    const surface = page.locator("[data-volt-dialog-content]");
    const thumb = dialog.getByRole("tablist").locator("[data-thumb]");
    const gap = async (name: string) => {
      const tab = (await dialog.getByRole("tab", { name }).boundingBox())!;
      const box = (await thumb.boundingBox())!;
      return Math.abs(tab.x - box.x) + Math.abs(tab.width - box.width);
    };
    await expect(page.getByTestId("modal-body")).toHaveCSS("pointer-events", "auto");
    await page.waitForTimeout(800); // the details may still be easing the dialog to its height
    const height = (await surface.boundingBox())!.height;

    // Twice: the first slide must not freeze the thumb for the next one.
    for (const name of ["Games", "Templates", "Projects", "Games"]) {
      await dialog.getByRole("tab", { name }).click();
      await expect.poll(() => gap(name)).toBeLessThan(3);
      await page.waitForTimeout(500);
      expect(await gap(name)).toBeLessThan(3);
      expect(Math.abs((await surface.boundingBox())!.height - height)).toBeLessThan(2);
    }
    await expect(dialog.getByRole("tabpanel").getByText("Duel of Factions")).toBeVisible();
    await expect(dialog.getByRole("tabpanel").getByText("Single-player strategy card game")).toBeVisible();
  });

  test("arrow keys select the next tab and show only its panel", async ({ page }) => {
    const dialog = await open(page, "community");
    const tabs = dialog.getByRole("tab");
    await expect(tabs).toHaveCount(3);
    await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");

    await tabs.nth(0).focus();
    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");

    const panel = dialog.getByRole("tabpanel");
    await expect(panel).toHaveCount(1); // the inactive ones are out of the accessibility tree
    await expect(panel).toHaveAttribute("aria-labelledby", (await tabs.nth(1).getAttribute("id"))!);
  });

  test("tabs fit a phone and are big enough to touch", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const dialog = await open(page, "community");
    const list = dialog.getByRole("tablist");
    expect(await list.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    for (const tab of await dialog.getByRole("tab").all()) {
      expect((await tab.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
  });
});

test.describe("contact form validation", () => {
  test("an empty form is not sent and focuses the first invalid field", async ({ page }) => {
    let sent = false;
    await page.route("/api/send-email", (route) => {
      sent = true;
      return route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
    });
    await open(page, "social");
    const form = page.getByTestId("social-contact-form");
    const name = form.getByRole("textbox", { name: "Name" });
    await expect(name).not.toHaveAttribute("aria-invalid", "true");

    await form.locator('button[type="submit"]').click();
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(form.locator('textarea[name="message"]')).toHaveAttribute("aria-invalid", "true");
    expect(sent).toBe(false);

    await name.fill("Ada");
    await form.locator('input[name="email"]').fill("ada@example.com");
    await form.locator('textarea[name="message"]').fill("Hello");
    await form.locator('button[type="submit"]').click();
    await expect(page.getByTestId("social-contact-error")).toContainText(/sent/i);
    expect(sent).toBe(true);
    // Emptied after sending, but not flagged as wrong.
    await expect(name).toHaveValue("");
    await expect(name).not.toHaveAttribute("aria-invalid", "true");
  });
});

test.describe("dialogs", () => {
  test("the page behind is inert, the backdrop closes, and focus returns", async ({ page }) => {
    const dialog = await open(page, "services");
    await expect(page.locator("app-root")).toHaveAttribute("inert", "");
    await page.mouse.click(5, 5);
    await expect(dialog).toHaveCount(0);
    await expect(page.locator("app-root")).not.toHaveAttribute("inert", "");
    await expect(page.getByTestId("portfolio-card-services")).toBeFocused();
  });

  test("closing flies the surface back to its card", async ({ page }) => {
    await open(page, "services");
    const card = (await page.getByTestId("portfolio-card-services").boundingBox())!;
    const widths = await page.evaluate(async () => {
      const el = document.querySelector<HTMLElement>("[data-volt-dialog-content]")!;
      const seen: number[] = [];
      document.querySelector<HTMLElement>("[data-testid=modal-close]")!.click();
      while (el.isConnected) {
        seen.push(el.getBoundingClientRect().width);
        await new Promise(requestAnimationFrame);
      }
      return seen;
    });
    expect(widths[0]).toBe(800);
    expect(Math.abs(widths[widths.length - 1] - card.width)).toBeLessThan(60);
  });

  test("closing in the middle of the opening flight leaves nothing behind", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const card = page.getByTestId("portfolio-card-community");
    for (const delay of [0, 120, 260, 420]) {
      await card.click();
      // The flight starts when the dialog is rendered, a frame after the click.
      await expect(page.getByRole("dialog")).toBeAttached();
      await page.waitForTimeout(delay);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(card).toBeFocused();
      await expect(page.locator("app-root")).not.toHaveAttribute("inert", "");
    }
  });

  test("the about sheet closes from its button and gives focus back", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const opener = page.getByRole("button", { name: "Open about me" });
    await opener.click();
    await expect(page.getByRole("dialog", { name: /Andersseen/ })).toBeVisible();
    await expect(page.getByTestId("about-close")).toBeFocused();
    await page.getByTestId("about-close").click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(opener).toBeFocused();
  });

  test("reduced motion opens and closes without a flight", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const dialog = await open(page, "stack");
    const widths = await page.evaluate(async () => {
      const el = document.querySelector<HTMLElement>("[data-volt-dialog-content]")!;
      const seen = new Set<number>();
      document.querySelector<HTMLElement>("[data-testid=modal-close]")!.click();
      while (el.isConnected) {
        seen.add(Math.round(el.getBoundingClientRect().width));
        await new Promise(requestAnimationFrame);
      }
      return [...seen];
    });
    expect(widths.length).toBeLessThanOrEqual(2); // resting size, then the card's: nothing in between
    await expect(dialog).toHaveCount(0);
  });
});
