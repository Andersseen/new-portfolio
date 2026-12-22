import { test as base } from "@playwright/test";

export * from "@playwright/test";

/**
 * The page asks `/api/articles` for the Medium feed, which can take longer than a test. An empty
 * answer keeps the built-in list, so the tests do not depend on Medium.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route("**/api/articles", (route) => route.fulfill({ json: { articles: [] } }));
    await use(page);
  },
});
