import { testWithLocale as test } from "../lib/locale";
import { openSidebar } from "../lib/machines";
import { expect, openFixtureSession } from "../lib/test";

const LOCALES = ["en", "de", "es", "fil", "fr", "id", "ja", "km", "lo", "ms", "my", "th", "vi", "zh"];
/** Their three names need more room than the default width has. */
const LONG_NAMES = ["fil", "ja", "my"];

// The service worker would answer before page.route() sees the request.
test.use({ serviceWorkers: "block" });

test("the sidebar tabs fit at narrow and default widths in every language", async ({ page, routeLocale }) => {
  test.skip((page.viewportSize()?.width ?? 0) <= 900, "there the sidebar covers the page");
  // It loads the page once for each language.
  test.slow();
  for (const locale of LOCALES) {
    await page.unrouteAll({ behavior: "wait" });
    await routeLocale(locale);
    await openFixtureSession(page, "demo");
    await expect(page.locator("html")).toHaveAttribute("lang", new RegExp(`^${locale}`));
    for (const index of [0, 1, 2]) {
      const tab = page.locator(".sidebar-tab").nth(index);
      await tab.click();
      const states = await tab.evaluate((open, widths) => {
        const tabbar = open.parentElement!;
        const names = [...tabbar.querySelectorAll<HTMLElement>(".sidebar-tab > span")];
        const buttons = [...tabbar.querySelectorAll("button")];
        return widths.map((width) => {
          document.documentElement.style.setProperty("--sidebar-width", `${width}px`);
          const bar = tabbar.getBoundingClientRect();
          const boxes = buttons
            .filter((button) => button.offsetWidth)
            .map((button) => button.getBoundingClientRect());
          const visibleNames = names.filter((name) => name.getBoundingClientRect().width > 1);
          return {
            width,
            // A label can be cut by its own box or extend past the edge of its tab.
            isNameCut: visibleNames.some((name) => {
              const tab = name.parentElement!.getBoundingClientRect();
              const text = name.getBoundingClientRect();
              return (
                name.scrollWidth > name.clientWidth || text.left < tab.left || text.right > tab.right
              );
            }),
            activeNameVisible: visibleNames.some((name) => name.parentElement === open),
            visibleNameCount: visibleNames.length,
            isOutside: boxes.some(({ right }) => right > bar.right),
            overlaps: boxes.some(({ left }, i) => i > 0 && left < boxes[i - 1].right - 0.5),
          };
        });
      }, [240, 280, 360, 380, 400]);
      for (const { width, visibleNameCount, ...state } of states) {
        const scenario = `${locale}, ${width}px, tab ${index}`;
        expect(state, scenario).toEqual({
          isNameCut: false,
          activeNameVisible: true,
          isOutside: false,
          overlaps: false,
        });
        const namesFit = width === 400 || (width >= 280 && !LONG_NAMES.includes(locale));
        expect(visibleNameCount, scenario).toBe(namesFit ? 3 : 1);
      }
    }
    await expect(page.locator(".sidebar-tab").first()).toHaveAccessibleName(/\S/);
  }
});

test("a long name of a custom language is cut and moves no button out", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) <= 900, "there the sidebar covers the page");
  await openFixtureSession(page, "demo");
  for (const index of [0, 1, 2]) {
    await page.locator(".sidebar-tab").nth(index).click();
    const states = await page.locator(".sidebar-tabbar").evaluate((bar) => {
      document.documentElement.lang = "en-XA";
      const label = bar.querySelector<HTMLElement>(".sidebar-tab.active > span")!;
      const name = label.textContent;
      label.textContent = "A long translation of the open sidebar tab, longer than the bar";
      const states = [240, 280, 400].map((width) => {
        document.documentElement.style.setProperty("--sidebar-width", `${width}px`);
        const right = bar.getBoundingClientRect().right;
        return {
          width,
          isCut: label.scrollWidth > label.clientWidth,
          isOutside: [...bar.querySelectorAll("button")].some(
            (button) => button.getBoundingClientRect().right > right,
          ),
          isHideButtonWhole: bar.querySelector<HTMLElement>("#hide-sidebar")!.offsetWidth >= 28,
        };
      });
      label.textContent = name;
      return states;
    });
    expect(states, `tab ${index}`).toEqual(
      [240, 280, 400].map((width) => ({
        width,
        isCut: true,
        isOutside: false,
        isHideButtonWhole: true,
      })),
    );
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
