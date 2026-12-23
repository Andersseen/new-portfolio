import { expect, test, type Page } from "./fixtures";

const DEFAULT = ["projects", "community", "design", "social", "services", "stack", "articles"];

async function home(page: Page) {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("#page-loader")).toHaveCount(0);
  await settled(page, "projects");
}

const order = (page: Page) =>
  page.locator("[data-tile]").evaluateAll((els) => els.map((el) => el.getAttribute("data-tile")));

const card = (page: Page, id: string) => page.locator(`[data-tile="${id}"] app-portfolio-card`);

/** How far a card is from the slot it belongs to. */
const offset = (page: Page, id: string) =>
  card(page, id).evaluate((el) => {
    const cell = el.closest<HTMLElement>("[data-tile]")!;
    const grid = cell.parentElement!;
    const g = grid.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    return Math.hypot(
      box.left - (g.left + cell.offsetLeft - grid.offsetLeft),
      box.top - (g.top + cell.offsetTop - grid.offsetTop),
    );
  });

const settled = (page: Page, id: string) => expect.poll(() => offset(page, id)).toBeLessThan(1);

async function centre(page: Page, id: string) {
  const box = (await card(page, id).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Presses `id` and moves the pointer over `target`, without letting go. */
async function dragOver(page: Page, id: string, target: string) {
  const from = await centre(page, id);
  const to = await centre(page, target);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  return to;
}

test.describe("reordering tiles", () => {
  test("a dragged tile stays under the pointer, swaps, and the order persists", async ({ page }) => {
    await home(page);
    const pointer = await dragOver(page, "projects", "community");

    // From a two-column slot to a one-column one: still held by its middle.
    await expect
      .poll(async () => {
        const at = await centre(page, "projects");
        return Math.hypot(at.x - pointer.x, at.y - pointer.y);
      })
      .toBeLessThan(12);
    await page.mouse.up();

    const swapped = ["community", "projects", ...DEFAULT.slice(2)];
    await expect.poll(() => order(page)).toEqual(swapped);
    await settled(page, "projects");
    await settled(page, "community");
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await page.reload();
    await expect.poll(() => order(page)).toEqual(swapped);
  });

  test("crossing several slots and coming back leaves everything in place", async ({ page }) => {
    // All three rows on screen: tiles below the fold have not made their entrance yet.
    await page.setViewportSize({ width: 1280, height: 1300 });
    await home(page);
    const start = await centre(page, "community");
    await dragOver(page, "community", "stack");
    await page.mouse.move(start.x, start.y, { steps: 12 });
    await page.mouse.up();
    for (const id of DEFAULT) await settled(page, id);
    expect(new Set(await order(page)).size).toBe(DEFAULT.length);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("a tile still opens with a click, also right after a drag", async ({ page }) => {
    await home(page);
    await dragOver(page, "design", "social");
    await page.mouse.up();
    await settled(page, "design");
    await page.getByTestId("portfolio-card-design").click();
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("reduced motion: tiles land at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await home(page);
    await dragOver(page, "design", "social");
    await page.mouse.up();
    await expect.poll(() => order(page)).toEqual(["projects", "community", "social", "design", ...DEFAULT.slice(4)]);
    expect(await offset(page, "design")).toBeLessThan(1);
  });

  test("phones do not drag, so the page can scroll", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await home(page);
    await expect(card(page, "projects")).toHaveCSS("touch-action", "auto");
  });
});

test.describe("own libraries", () => {
  test("icons are Lumen's, named, and nothing is fetched from an icon CDN", async ({ page }) => {
    const foreign: string[] = [];
    page.on("request", (request) => {
      if (/simpleicons/.test(request.url())) foreign.push(request.url());
    });
    await home(page);
    await expect(page.getByTestId("portfolio-card-stack").getByText("TypeScript").filter({ visible: true })).toBeVisible();
    await page.getByTestId("portfolio-card-stack").click();
    const cells = page.getByTestId("modal-body").locator("li");
    await expect(cells).toHaveCount(16);
    expect(await cells.locator("app-glyph svg").count()).toBe(16);
    expect(foreign).toEqual([]);
  });

  test("Enter presses the tile like a pointer does", async ({ page }) => {
    await home(page);
    const tile = page.getByTestId("portfolio-card-services");
    await tile.evaluate((el) => el.addEventListener("click", (event) => event.stopImmediatePropagation(), true));
    await tile.focus();
    await page.keyboard.down("Enter");
    await expect.poll(() => tile.evaluate((el) => el.getBoundingClientRect().width / (el as HTMLElement).offsetWidth)).toBeLessThan(0.99);
    await page.keyboard.up("Enter");
    await expect.poll(() => tile.evaluate((el) => el.getBoundingClientRect().width / (el as HTMLElement).offsetWidth)).toBeCloseTo(1, 2);
  });
});
