import { rmSync } from "node:fs";
import type { Page } from "@playwright/test";
import { test, expect } from "../lib/test";
import { startServer, stopServer, type StartedServer } from "../lib/server";

// The seasonal themes' stylesheets are heavy, so a page loads one only while
// that theme is active. The theme is one server-wide setting, so this runs on a
// private pi-web instance instead of the one every other spec shares.

const NEW_YEAR = "2027-new-year";
const NEW_YEAR_BG = "rgb(11, 14, 35)";
const DARK_BG = "rgb(24, 32, 51)";

async function postSettings(server: StartedServer, settings: Record<string, string>) {
  const res = await fetch(`${server.baseURL}/api/settings`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ settings }),
  });
  if (!res.ok) throw new Error(`POST /api/settings: HTTP ${res.status}`);
}

/** Record the theme and painted background at every frame, from the first. */
async function recordFrames(page: Page) {
  await page.addInitScript(() => {
    const frames: { theme: string; body: string }[] = [];
    (window as unknown as { __frames: typeof frames }).__frames = frames;
    const snap = () => {
      if (document.body) {
        frames.push({
          theme: document.documentElement.dataset.theme || "",
          body: getComputedStyle(document.body).backgroundColor,
        });
      }
      requestAnimationFrame(snap);
    };
    requestAnimationFrame(snap);
  });
}

const frameStates = (page: Page) =>
  page.evaluate(() => [
    ...new Set(
      (
        window as unknown as { __frames: { theme: string; body: string }[] }
      ).__frames.map((f) => `${f.theme} ${f.body}`),
    ),
  ]);

/** Hold seasonal stylesheets back, so a load that does not wait would show. */
async function delaySeasonalCss(page: Page, ms: number) {
  await page.route("**/themes/*.css", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, ms));
    await route.continue();
  });
}

function seasonalRequests(page: Page) {
  const urls: string[] = [];
  page.on("request", (request) => {
    if (/\/themes\/(christmas-2026|2027-new-year)\.css/.test(request.url())) {
      urls.push(new URL(request.url()).pathname);
    }
  });
  return urls;
}

test.describe.serial("seasonal themes", () => {
  let server: StartedServer;

  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "Desktop Chrome", "runs a private server; run once");
  });

  test.beforeAll(async ({}, testInfo) => {
    if (testInfo.project.name !== "Desktop Chrome") return;
    server = await startServer("agent-seasonal-themes");
    await postSettings(server, {
      "pi-web:v1:cat:enabled": "false",
      "pi-web:v1:auto-title:enabled": "false",
    });
  });

  test.afterAll(() => {
    if (!server) return;
    stopServer(server.child.pid!);
    rmSync(server.agentDir, { recursive: true, force: true });
  });

  test("a page on Dark carries no seasonal CSS and fetches none", async ({ page }) => {
    await postSettings(server, { "pi-web-theme": "dark" });
    const requested = seasonalRequests(page);
    await page.goto(`${server.baseURL}/`);
    await expect(page.locator("#content")).toBeVisible();

    expect(requested).toEqual([]);
    const html = await page.content();
    expect(html).not.toContain('[data-theme="2027-new-year"]');
    expect(html).not.toContain('[data-theme="christmas-2026"]');
  });

  test("a seasonal theme is on the page from the first paint, and again on reload", async ({
    page,
  }) => {
    await postSettings(server, { "pi-web-theme": NEW_YEAR });
    await recordFrames(page);
    await delaySeasonalCss(page, 300);
    const requested = seasonalRequests(page);

    await page.goto(`${server.baseURL}/`);
    await expect(page.locator("#content")).toBeVisible();
    expect(await frameStates(page)).toEqual([`${NEW_YEAR} ${NEW_YEAR_BG}`]);
    // Only the active theme's stylesheet, never the other one.
    expect([...new Set(requested)]).toEqual([`/themes/${NEW_YEAR}.css`]);

    await page.reload();
    await expect(page.locator("#content")).toBeVisible();
    expect(await frameStates(page)).toEqual([`${NEW_YEAR} ${NEW_YEAR_BG}`]);
  });

  test("switching to a seasonal theme waits for its stylesheet", async ({ page }) => {
    await postSettings(server, { "pi-web-theme": "dark" });
    await page.goto(`${server.baseURL}/settings?section=appearance`);
    const select = page.locator("[data-setting-theme]");
    await expect(select).toBeVisible();

    await delaySeasonalCss(page, 400);
    await page.evaluate(() => {
      const frames: string[] = [];
      (window as unknown as { __states: string[] }).__states = frames;
      const snap = () => {
        frames.push(
          `${document.documentElement.dataset.theme} ${getComputedStyle(document.body).backgroundColor}`,
        );
        requestAnimationFrame(snap);
      };
      snap();
    });
    await select.selectOption(NEW_YEAR);

    // Dark until the stylesheet arrived, then the theme: never its name with
    // Dark's colors, which would stay among the recorded states. The frame with
    // the theme can come after data-theme has changed, so wait for the record.
    await expect
      .poll(() =>
        page.evaluate(() => [
          ...new Set((window as unknown as { __states: string[] }).__states),
        ]),
      )
      .toEqual([`dark ${DARK_BG}`, `${NEW_YEAR} ${NEW_YEAR_BG}`]);
  });
});
