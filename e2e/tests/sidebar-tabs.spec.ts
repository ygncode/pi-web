import { routeLocale } from "../lib/locale";
import { openSidebar } from "../lib/machines";
import { expect, openFixtureSession, test } from "../lib/test";

const LOCALES = ["en", "de", "es", "fil", "fr", "id", "ja", "km", "lo", "ms", "my", "th", "vi", "zh"];

// The service worker would answer before page.route() sees the request.
test.use({ serviceWorkers: "block" });

test("the sidebar tabs fit at its smallest width in every language", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) <= 900, "there the sidebar covers the page");
  // It loads the page once for each language.
  test.slow();
  for (const locale of LOCALES) {
    await page.unrouteAll({ behavior: "wait" });
    await routeLocale(page, locale);
    await openFixtureSession(page, "demo");
    await expect(page.locator("html")).toHaveAttribute("lang", new RegExp(`^${locale}`));
    await page.evaluate(() => document.documentElement.style.setProperty("--sidebar-width", "240px"));
    for (const index of [0, 1, 2]) {
      const tab = page.locator(".sidebar-tab").nth(index);
      await tab.click();
      const state = await tab.evaluate((open) => {
        const name = open.querySelector("span")!;
        const bar = open.parentElement!.getBoundingClientRect();
        const boxes = [...open.parentElement!.querySelectorAll("button")]
          .filter((button) => button.offsetWidth)
          .map((button) => button.getBoundingClientRect());
        return {
          // Cut off, or wider than its tab and so over the next one.
          isNameCut:
            name.scrollWidth > name.clientWidth ||
            [...open.parentElement!.querySelectorAll(".sidebar-tab > span")].some((span) => {
              const tab = span.parentElement!.getBoundingClientRect();
              const text = span.getBoundingClientRect();
              return text.width > 1 && (text.left < tab.left || text.right > tab.right);
            }),
          isOutside: boxes.some(({ right }) => right > bar.right),
          overlaps: boxes.some(({ left }, i) => i > 0 && left < boxes[i - 1].right - 0.5),
        };
      });
      expect(state, `${locale}, tab ${index}`).toEqual({
        isNameCut: false,
        isOutside: false,
        overlaps: false,
      });
    }
    await expect(page.locator(".sidebar-tab").first()).toHaveAccessibleName(/\S/);
  }
});

test("the sidebar is easy to hit with a finger", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("pi-web:v1:left-sidebar-tab", "projects"));
  await openFixtureSession(page, "demo");
  test.skip(
    !(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)),
    "only on touch screens",
  );
  await openSidebar(page);
  for (const index of [0, 1, 2]) {
    await page.locator(".sidebar-tab").nth(index).click();
    const small = await page.locator("#sidebar").evaluate((sidebar) =>
      [...sidebar.querySelectorAll<HTMLElement>("button, a, .sidebar-search-shell")]
        .filter((el) => el.offsetWidth && !el.closest(".session-header-machine"))
        .map((el) => ({ name: el.className, height: el.offsetHeight }))
        .filter(({ height }) => height < 44),
    );
    expect(small, `tab ${index}`).toEqual([]);
  }
});
