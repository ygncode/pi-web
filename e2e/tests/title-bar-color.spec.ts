import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { api, removeServer, signIn } from "../lib/machines";
import { startServer, type StartedServer } from "../lib/server";
import { expect, test } from "../lib/test";

// In the installed app the page draws the title bar, and the system paints the corner with
// the window's buttons in `theme-color`. Both must be one color. The browser cannot install
// the app here, so the test says that it is one.

const TOKEN = "title-bar-token";
let server: StartedServer;

test.beforeAll(async ({}, info) => {
  server = await startServer(`title-bar-${info.workerIndex}`, { token: TOKEN });
  const themes = join(server.agentDir, "pi-web", "themes");
  mkdirSync(themes, { recursive: true });
  const theme = (name: string, more = "") =>
    writeFileSync(
      join(themes, `${name}.css`),
      `[data-theme="${name}"] { --body-bg: #204060; --text: #fff; ${more} }`,
    );
  theme("own-bar", "--chrome-bg: #803010;");
  theme("no-bar");
});
test.afterAll(() => removeServer(server));

async function open(page: Page, theme: string, isApp = true) {
  await api(server, TOKEN, "/api/settings", { body: { settings: { "pi-web-theme": theme } } });
  if (isApp) {
    await page.addInitScript(() => {
      const original = window.matchMedia.bind(window);
      window.matchMedia = (query) => {
        const list = original(query);
        if (query.includes("window-controls-overlay")) {
          Object.defineProperty(list, "matches", { value: true });
        }
        return list;
      };
    });
  }
  await signIn(page, server, TOKEN);
  await page.goto(`${server.baseURL}/settings?section=appearance`);
}

/** The colors as the screen shows them, and the tag as it is written. */
const colors = (page: Page) =>
  page.evaluate(() => {
    const shown = (color: string) => {
      const context = document.createElement("canvas").getContext("2d")!;
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data].join();
    };
    const tag = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content;
    const bar = document.querySelector(".session-header-bar");
    return {
      tag,
      window: shown(tag),
      surround: shown(getComputedStyle(document.documentElement).backgroundColor),
      bar: bar && shown(getComputedStyle(bar).backgroundColor),
    };
  });

const OWN_BAR = "128,48,16,255";
const DERIVED_BAR = "29,58,86,255"; // 90% of the theme's background
const BODY = "32,64,96,255";

for (const [theme, bar] of [
  ["own-bar", OWN_BAR],
  ["no-bar", DERIVED_BAR],
  ["dark", "15,21,34,255"],
]) {
  test(`the window has the color of the top bar in the app, theme ${theme}`, async ({ page }) => {
    await open(page, theme);
    await expect(page.locator(".settings-pane")).toBeVisible();
    await expect
      .poll(async () => (({ tag: _, ...rest }) => rest)(await colors(page)))
      .toEqual({ window: bar, surround: bar, bar });
    // The tag takes a plain color only.
    expect((await colors(page)).tag).toMatch(/^(#|rgb)/);
  });
}

test("the app's title bar is right before the app has started", async ({ page }) => {
  await page.route("**/static/assets/app-*.js", (route) => route.abort());
  await open(page, "own-bar");
  // The start logo covers the page in the color of its background.
  await expect
    .poll(() => colors(page))
    .toMatchObject({ window: BODY, surround: OWN_BAR, bar: null });
});

test("the color follows a change of the theme", async ({ page }) => {
  await open(page, "dark");
  await expect(page.locator(".settings-pane")).toBeVisible();
  await api(server, TOKEN, "/api/settings", { body: { settings: { "pi-web-theme": "own-bar" } } });
  await expect.poll(() => colors(page)).toMatchObject({ window: OWN_BAR, bar: OWN_BAR });
  await api(server, TOKEN, "/api/settings", { body: { settings: { "pi-web-theme": "dark" } } });
  await expect.poll(() => colors(page)).toMatchObject({ window: "15,21,34,255" });
});

for (const [theme, bar, body] of [
  ["own-bar", OWN_BAR, BODY],
  ["dark", "15,21,34,255", "24,32,51,255"],
]) {
  test(`the color follows when the app's title bar is switched on and off, theme ${theme}`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const overlay = Object.assign(new EventTarget(), { visible: false });
      Object.defineProperty(navigator, "windowControlsOverlay", { value: overlay });
    });
    const switchTo = (visible: boolean) =>
      page.evaluate((visible) => {
        const { windowControlsOverlay } = navigator as unknown as {
          windowControlsOverlay: EventTarget & { visible: boolean };
        };
        windowControlsOverlay.visible = visible;
        windowControlsOverlay.dispatchEvent(new Event("geometrychange"));
      }, visible);
    await open(page, theme, false);
    await expect(page.locator(".settings-pane")).toBeVisible();
    await expect(page.locator("#start-logo")).toHaveCount(0);
    await expect.poll(() => colors(page)).toMatchObject({ window: body, surround: body });
    await switchTo(true);
    await expect.poll(() => colors(page)).toMatchObject({ window: bar, surround: bar, bar });
    await switchTo(false);
    await expect.poll(() => colors(page)).toMatchObject({ window: body, surround: body });
  });
}

test("a browser tab keeps the background of the page", async ({ page }) => {
  await open(page, "own-bar", false);
  await expect(page.locator(".settings-pane")).toBeVisible();
  await expect.poll(() => colors(page)).toMatchObject({ window: BODY, surround: BODY });
});
