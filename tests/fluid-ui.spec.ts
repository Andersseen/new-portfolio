import { expect, test, type Page } from "@playwright/test";

const IDS = ["projects", "community", "design", "social", "services", "stack", "articles"];
const PHONE = { width: 390, height: 844 };

const surface = (page: Page) => page.locator("[data-volt-dialog-content]");

async function home(page: Page, path = "/") {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await expect(page.locator("#page-loader")).toHaveCount(0);
}

async function openModal(page: Page, id: string) {
  await page.getByTestId(`portfolio-card-${id}`).click();
  await expect(surface(page)).not.toHaveAttribute("aria-busy", "true");
  await expect(page.getByTestId("modal-body")).toHaveCSS("pointer-events", "auto");
}

/** Presses the handle, pulls it down by `distance` px over `ms`, and lets go. */
async function pull(page: Page, handle: string, distance: number, ms: number, settle = 0) {
  const box = (await page.getByTestId(handle).boundingBox())!;
  const x = box.x + box.width * 0.45;
  const y = box.y + 12;
  await page.mouse.move(x, y);
  await page.mouse.down();
  const steps = 10;
  for (let i = 1; i <= steps; i += 1) {
    await page.mouse.move(x, y + (distance * i) / steps);
    await page.waitForTimeout(ms / steps);
  }
  await page.waitForTimeout(settle);
}

/** Where the sheet rests, once it has stopped adjusting to its content's height. */
async function restingTop(page: Page) {
  let last = Number.NaN;
  await expect
    .poll(async () => {
      const before = last;
      last = await top(page);
      return last === before;
    }, { intervals: [150] })
    .toBe(true);
  return last;
}

const top = (page: Page) => surface(page).evaluate((el) => el.getBoundingClientRect().top);

test.describe("bottom sheets", () => {
  test("a phone modal follows the pointer, and springs back after a short pull", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await home(page);
    await openModal(page, "community");
    const rest = await restingTop(page);

    await pull(page, "modal-header", 120, 200, 200);
    // 1:1, minus the few px that tell a drag from a tap.
    expect(Math.abs((await top(page)) - rest - 120)).toBeLessThanOrEqual(7);
    await page.mouse.up();
    await expect.poll(() => top(page).then((y) => Math.abs(y - rest))).toBeLessThan(1);
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("a long pull closes it through the bottom and gives focus back", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await home(page);
    await openModal(page, "services");
    await pull(page, "modal-header", 450, 200, 150);
    const tops = page.evaluate(async () => {
      const el = document.querySelector<HTMLElement>("[data-volt-dialog-content]")!;
      const seen: number[] = [];
      while (el.isConnected) {
        seen.push(el.getBoundingClientRect().top);
        await new Promise(requestAnimationFrame);
      }
      return seen;
    });
    await page.mouse.up();
    const seen = await tops;
    // Never jumps back up on its way out.
    seen.slice(1).forEach((value, i) => expect(value).toBeGreaterThanOrEqual(seen[i]! - 1));
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByTestId("portfolio-card-services")).toBeFocused();
    await expect(page.getByTestId("portfolio-card-services")).toBeVisible();
  });

  test("the About sheet can be pulled down, and a pull upwards only stretches", async ({ page }) => {
    await home(page);
    await page.getByRole("button", { name: "Open about me" }).click();
    await expect(page.getByTestId("about-close")).toBeFocused();
    const rest = await restingTop(page);
    await pull(page, "about-handle", -40, 100);
    const stretched = rest - (await top(page));
    expect(stretched).toBeGreaterThan(0);
    expect(stretched).toBeLessThan(40);
    await page.mouse.up();
    await expect.poll(() => top(page).then((y) => Math.abs(y - rest))).toBeLessThan(1);

    await pull(page, "about-handle", 500, 200, 150);
    await page.mouse.up();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("a centred dialog does not move, and a pull leaves it open", async ({ page }) => {
    await home(page);
    await openModal(page, "services");
    const rest = await restingTop(page);
    await pull(page, "modal-header", 200, 100);
    expect(await top(page)).toBe(rest);
    await page.mouse.up();
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("reduced motion: the sheet still follows, and closes without sliding", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(PHONE);
    await home(page);
    await openModal(page, "services");
    await pull(page, "modal-header", 450, 100, 150);
    await page.mouse.up();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator("app-root")).not.toHaveAttribute("inert", "");
  });
});

test.describe("tiles", () => {
  test("the dialog shows the icon and accent of its tile", async ({ page }) => {
    await home(page);
    const look = (el: Element) => ({
      icon: el.querySelector("svg")!.parentElement!.tagName,
      color: getComputedStyle(el).backgroundColor,
    });
    const tile = await page.getByTestId("portfolio-card-design").locator("app-icon-tile").first().evaluate(look);
    await openModal(page, "design");
    const dialog = await page.getByTestId("modal-header").locator("app-icon-tile").evaluate(look);
    expect(dialog).toEqual(tile);
  });

  // The slots are 2-1 / 1-1-1 / 1-2 columns: these orders put every tile in a wide and a narrow one.
  const ORDERS = [IDS, ["community", "projects", "articles", "design", "services", "social", "stack"],
    ["design", "stack", "community", "projects", "articles", "services", "social"],
    ["services", "design", "social", "community", "stack", "projects", "articles"],
    ["stack", "articles", "design", "projects", "social", "community", "services"]];
  for (const path of ["/", "/es", "/uk"]) {
    test(`content fits its slot whatever the order (${path})`, async ({ page }) => {
      test.setTimeout(60_000);
      await home(page, path);
      for (const order of ORDERS) {
        await page.evaluate(
          (value) =>
            new Promise<void>((resolve, reject) => {
              const request = indexedDB.open("portfolio-db");
              request.onerror = () => reject(request.error);
              request.onsuccess = () => {
                const tx = request.result.transaction("kv", "readwrite");
                tx.objectStore("kv").put(value, "card-order");
                tx.oncomplete = () => {
                  request.result.close();
                  resolve();
                };
              };
            }),
          order,
        );
        await page.reload();
        await expect
          .poll(() => page.locator("[data-swapy-slot]").evaluateAll((els) => els.map((el) => el.getAttribute("data-swapy-slot"))))
          .toEqual(order);
        for (const width of [768, 1024, 1280]) {
          await page.setViewportSize({ width, height: 900 });
          const bad = await page.locator("#portfolio-grid button > volt-card").evaluateAll((cards) =>
            cards.flatMap((card) => {
              const id = card.closest("[data-swapy-item]")!.getAttribute("data-swapy-item");
              const box = card.getBoundingClientRect();
              const header = card.firstElementChild!.getBoundingClientRect();
              // The screenshots are out of the flow on purpose.
              const blocks = [...card.querySelectorAll("app-card-content > :not([aria-hidden])")];
              return blocks
                .map((el) => el.getBoundingClientRect())
                .filter((r) => r.height > 0 && (r.top < header.bottom - 1 || r.bottom > box.bottom || r.right > box.right))
                .map((r) => `${id} ${Math.round(box.width)}px: ${Math.round(r.top - header.bottom)} / ${Math.round(box.bottom - r.bottom)}`);
            }),
          );
          expect(bad, `${path} at ${width}px, ${order[0]} first`).toEqual([]);
        }
      }
    });
  }
});
