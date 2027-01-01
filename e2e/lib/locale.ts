import type { Page } from "@playwright/test";
import { test } from "./test";

export const LOCALE_KEY = "pi-web:v1:locale";

/** `test` with routeLocale(code) for its page. */
export const testWithLocale = test.extend<{ routeLocale: (code: string) => Promise<void> }>({
  routeLocale: async ({ page }, use) => {
    await use((code) => routeLocale(page, code));
    // The page may still be asking for the settings, and the answer ends with the test.
    await page.unrouteAll({ behavior: "ignoreErrors" });
  },
});

/**
 * Render this page in `code` without touching the shared server's settings.
 * The server's boot tag (and the later /api/settings hydration) win over
 * localStorage, so both are rewritten in flight for this page only.
 */
async function routeLocale(page: Page, code: string): Promise<void> {
  await page.route(
    (url) => url.pathname === "/api/settings",
    async (route) => {
      if (route.request().method() !== "GET") return route.fallback();
      const response = await route.fetch();
      const body = await response.json();
      body.settings = { ...body.settings, [LOCALE_KEY]: code };
      await route.fulfill({ response, json: body });
    },
  );
  await page.route("**/*", async (route) => {
    if (route.request().resourceType() !== "document") return route.fallback();
    const response = await route.fetch();
    const html = (await response.text())
      .replace(/<html lang="[^"]*"/, `<html lang="${code}"`)
      .replace(
        /(<script id="pi-web-settings-boot" type="application\/json">)(.*?)(<\/script>)/s,
        (_, open, json, close) =>
          open +
          JSON.stringify({ ...JSON.parse(json), [LOCALE_KEY]: code }) +
          close,
      );
    await route.fulfill({ response, body: html });
  });
}
