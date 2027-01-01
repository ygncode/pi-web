import type { Page } from "@playwright/test";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import { hold } from "../lib/hold";
import { api, removeServer, seedSession, signIn, startQuietServer } from "../lib/machines";
import { startServer, type StartedServer } from "../lib/server";
import { realWorkingDir } from "../lib/sessions";

// The logo in the first HTML, while the app and its first session load.

test.use({ serviceWorkers: "block" });

const TOKEN = "e2e-dummy-token";
const THEMES = {
  dark: "rgb(24, 32, 51)",
  light: "rgb(242, 245, 251)",
  nord: "rgb(46, 52, 64)",
  dracula: "rgb(40, 42, 54)",
  "christmas-2026": "rgb(15, 31, 26)",
  "2027-new-year": "rgb(11, 14, 35)",
  sepia: "rgb(244, 236, 216)",
};

let server: StartedServer;

test.beforeEach(async ({ page }, testInfo) => {
  server = await startQuietServer(`agent-start-logo-${testInfo.workerIndex}`, {
    token: TOKEN,
    prepare: (dir) => {
      seedSession(dir, "first.jsonl", realWorkingDir(), "The first session");
      seedSession(dir, "second.jsonl", realWorkingDir(), "The second session");
    },
  });
  await signIn(page, server, TOKEN);
  await collapseScratchpad(page);
});

test.afterEach(() => removeServer(server));

const logo = (page: Page) => page.locator("#start-logo");
const holdApp = (page: Page) =>
  hold(page, (request) => /\/assets\/app-/.test(request.url()));
const holdSession = (page: Page, id = "") =>
  hold(page, (request) => request.url().includes(`/api/session?id=${id}`));
const open = (page: Page, id = "first") =>
  page.goto(`${server.baseURL}/session?id=${id}.jsonl`, { waitUntil: "commit" });
const themeColor = (page: Page) =>
  page.evaluate(() => {
    const probe = document.createElement("i");
    probe.style.color = document.querySelector<HTMLMetaElement>("meta[name=theme-color]")!.content;
    document.documentElement.append(probe);
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  });

test("shows before the app has arrived, and leaves for the session", async ({ page }) => {
  const app = await holdApp(page);
  await open(page);
  await expect(logo(page).locator(".start-logo-mark")).toBeVisible();
  await expect(page.locator("#spa-root")).toBeEmpty();
  // Built up within a usual start.
  const builtAfter = await logo(page).evaluate((element) =>
    Math.max(
      ...[...element.querySelectorAll("i")].map(
        (block) => block.getAnimations()[0]?.effect?.getComputedTiming().endTime as number ?? 0,
      ),
    ),
  );
  expect(builtAfter).toBeLessThan(250);

  await app.release();
  await expect(page.locator("#messages")).toContainText("The first session");
  await expect(logo(page)).toHaveCount(0);
});

test("has the colors of every theme, also in the title bar", async ({ page }) => {
  const saved = await api(server, TOKEN, "/api/themes", {
    body: {
      action: "save",
      name: "sepia",
      css: '[data-theme="sepia"] { --body-bg: #f4ecd8; --text: #433422; }',
    },
  });
  expect(saved.ok, await saved.text()).toBe(true);
  await page.route(/\/assets\/app-/, () => {});
  for (const [theme, color] of Object.entries(THEMES)) {
    await api(server, TOKEN, "/api/settings", { body: { settings: { "pi-web-theme": theme } } });
    await open(page);
    await expect(logo(page), theme).toHaveCSS("background-color", color);
    expect(await themeColor(page), theme).toBe(color);
  }
});

test("the manifest has the theme only for whoever is signed in", async ({ page, browser }) => {
  await api(server, TOKEN, "/api/settings", { body: { settings: { "pi-web-theme": "light" } } });
  await open(page);
  // As the browser asks for it: with what the link says.
  const readManifest = async (visitor: Page) =>
    visitor.evaluate(async () => {
      const link = document.querySelector<HTMLLinkElement>("link[rel=manifest]");
      const credentials = link?.crossOrigin === "use-credentials" ? "include" : "omit";
      const response = await fetch("/manifest.webmanifest", { credentials });
      return (await response.json()).background_color;
    });
  expect(await readManifest(page)).toBe("#f2f5fb");

  // The page that asks for the token does not link it, and may not fetch anything.
  const stranger = await browser.newContext();
  const manifest = await stranger.request.get(`${server.baseURL}/manifest.webmanifest`);
  expect((await manifest.json()).background_color).toBe("#0e0e13");
  await stranger.close();
});

test("stands still with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route(/\/assets\/app-/, () => {});
  await open(page);
  await expect(logo(page).locator(".start-logo-mark")).toBeVisible();
  expect(
    await logo(page).evaluate((element) => element.getAnimations({ subtree: true }).length),
  ).toBe(0);
});

test("says so when the app cannot be loaded, and tries again", async ({ page }) => {
  // Every request: after a failed preload the browser asks once more.
  await page.route(/\/assets\/app-/, (route) => route.abort());
  await open(page);
  await expect(logo(page).getByRole("alert")).toContainText("pi-web could not start");
  await page.unroute(/\/assets\/app-/);
  await logo(page).getByRole("button", { name: "Try again" }).click();
  await expect(page.locator("#messages")).toContainText("The first session");
  await expect(logo(page)).toHaveCount(0);
});

test("counts only errors of pi-web's own scripts", async ({ page }) => {
  const message = logo(page).locator(".start-logo-message");
  let script = "";
  await page.route(/\/assets\/app-/, (route) =>
    script ? route.fulfill({ contentType: "text/javascript", body: script }) : undefined,
  );
  await open(page);
  await expect(logo(page).locator(".start-logo-mark")).toBeVisible();
  const seen = page.waitForEvent("pageerror");
  await page.evaluate(() => {
    const extension = document.createElement("script");
    extension.textContent = "throw new Error('from a browser extension')";
    document.head.append(extension);
  });
  await seen;
  await expect(message).toBeEmpty();

  script = "throw new Error('from pi-web')";
  await open(page);
  await expect(message).toContainText("pi-web could not start");
});

test("says it in the language of the last start", async ({ page, browser }) => {
  await api(server, TOKEN, "/api/settings", { body: { settings: { "pi-web:v1:locale": "de" } } });
  await open(page);
  await expect(page.locator("#messages")).toContainText("The first session");
  // The same device without its cache, from which WebKit would take the app.
  const storageState = await page.context().storageState();
  const later = await (await browser.newContext({ storageState })).newPage();
  await later.route(/\/assets\/app-/, (route) => route.abort());
  await open(later);
  await expect(logo(later).getByRole("alert")).toContainText("konnte nicht gestartet werden");
  await later.context().close();
});

test("says so when the start takes long", async ({ page }) => {
  await page.clock.install();
  await page.route(/\/assets\/app-/, () => {});
  await open(page);
  await expect(logo(page).locator(".start-logo-mark")).toBeVisible();
  await expect(logo(page).locator(".start-logo-message")).toBeEmpty();
  await page.clock.fastForward(10_000);
  const message = logo(page).getByRole("alert");
  await expect(message).toContainText("This takes longer than usual");
  // Trying again would throw away what has arrived of the app.
  await expect(message).toContainText("still loading");
  await expect(message.getByRole("button")).toHaveCount(0);
  await page.clock.fastForward(30_000);
  await expect(message.getByRole("button", { name: "Try again" })).toBeVisible();
});

test("loads only the language that is used, before anything is on the page", async ({ page }) => {
  await api(server, TOKEN, "/api/settings", { body: { settings: { "pi-web:v1:locale": "de" } } });
  const languages: string[] = [];
  page.on("request", (request) => {
    // Without Spanish: a library has a file es-….js too.
    const name = /\/assets\/(de|fil|fr|id|ja|km|lo|ms|my|th|vi|zh)-[\w-]+\.js$/.exec(request.url())?.[1];
    if (name) languages.push(name);
  });
  const language = await hold(page, (request) => /\/assets\/de-/.test(request.url()));
  await open(page);
  await language.arrived;
  await expect(page.locator("#spa-root")).toBeEmpty();
  await language.release();
  await expect(page.locator("#messages")).toContainText("The first session");
  await expect(page.locator("#tree-search")).toHaveAttribute("placeholder", /such/i);
  expect(languages).toEqual(["de"]);
});

test("is the only loading sign of a slow session, and lets the page be used", async ({ page }) => {
  // Its page has decorations of its own, which must not cover the logo.
  await api(server, TOKEN, "/api/settings", {
    body: { settings: { "pi-web-theme": "2027-new-year" } },
  });
  const session = await holdSession(page);
  await page.goto(server.baseURL, { waitUntil: "commit" });
  await expect(logo(page)).toHaveClass("uncovered");
  await expect(page.locator(".session-loading")).toHaveCSS("opacity", "0");
  await expect(page.getByRole("status")).toHaveCount(1);
  const onTop = await logo(page).locator("i").first().evaluate((block) => {
    block.style.pointerEvents = "auto";
    const { x, y } = block.getBoundingClientRect();
    return document.elementFromPoint(x + 8, y + 8) === block;
  });
  expect(onTop).toBe(true);
  await page.locator("#tree-toggle").click({ trial: true });
  await session.release();
  await expect(page.locator("#messages")).toContainText("session");
  await expect(logo(page)).toHaveCount(0);
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`stays in the middle of the content column (motion: ${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.clock.install();
    // Where the logo is in the moment the page appears around it.
    await page.addInitScript(() => {
      const middle = () => {
        const { x, width } = document.querySelector(".start-logo-mark")!.getBoundingClientRect();
        return x + width / 2;
      };
      new MutationObserver((_, observer) => {
        if (!document.querySelector("#start-logo.uncovered")) return;
        observer.disconnect();
        (window as unknown as { firstMiddle: number }).firstMiddle = middle();
      }).observe(document, { subtree: true, childList: true, attributeFilter: ["class"] });
    });
    const session = await holdSession(page);
    await page.goto(server.baseURL, { waitUntil: "commit" });
    await session.arrived;
    await page.clock.fastForward(10_000);
    await expect(logo(page)).toHaveClass(/uncovered/);
    test.skip(await isMobileLayout(page), "the sidebar is a drawer over the page");

    const retry = logo(page).getByRole("button", { name: "Try again" });
    const expectInColumn = async (what: string) => {
      await expect(async () => {
        const column = (await page.locator("#content-container").boundingBox())!;
        for (const part of [logo(page).locator(".start-logo-mark"), retry]) {
          const box = (await part.boundingBox())!;
          expect(Math.abs(box.x + box.width / 2 - column.x - column.width / 2), what).toBeLessThan(1);
          expect(box.x, what).toBeGreaterThan(column.x);
        }
      }).toPass({ timeout: 5000 });
      await retry.click({ trial: true });
    };
    const windowWidth = page.viewportSize()!.width;
    await expectInColumn("normal sidebar");
    const column = (await page.locator("#content-container").boundingBox())!;
    const start = reducedMotion === "reduce" ? column.x + column.width / 2 : windowWidth / 2;
    const first = await page.evaluate(
      () => (window as unknown as { firstMiddle: number }).firstMiddle,
    );
    expect(Math.abs(first - start)).toBeLessThan(1);
    const moving = await logo(page).evaluate((element) =>
      [element, ...element.children].flatMap((part) => part.getAnimations()).length,
    );
    expect(moving > 0).toBe(reducedMotion === "no-preference");

    const handle = (await page.locator("#sidebar-resizer").boundingBox())!;
    await page.mouse.move(handle.x + 3, 300);
    await page.mouse.down();
    await page.mouse.move(700, 300, { steps: 4 });
    await page.mouse.up();
    expect((await page.locator("#sidebar").boundingBox())!.width).toBeGreaterThan(690);
    await expectInColumn("wide sidebar");
    await page.locator('#sidebar a[href*="/session?id="]').first().click({ trial: true });

    await page.locator("#tree-toggle").click();
    await expect(page.locator("#sidebar")).toBeHidden();
    await expectInColumn("no sidebar");
  });
}

test("makes way for the message about a session that is gone", async ({ page }) => {
  await open(page, "missing");
  await expect(page.locator(".session-loading--error")).toBeVisible();
  await expect(logo(page)).toHaveCount(0);
});

for (const path of ["/settings", "/schedules", "/nothing-here"]) {
  test(`leaves for ${path}`, async ({ page }) => {
    await page.goto(server.baseURL + path);
    await expect(logo(page)).toHaveCount(0);
  });
}

test("leaves when there is no session yet", async ({ page }, testInfo) => {
  const empty = await startServer(`agent-start-logo-empty-${testInfo.workerIndex}`, {
    withFixtures: false,
  });
  try {
    await page.goto(empty.baseURL);
    await expect(page.locator("#spa-root")).not.toBeEmpty();
    await expect(logo(page)).toHaveCount(0);
  } finally {
    await removeServer(empty);
  }
});

test("does not come back when the session changes", async ({ page }) => {
  await open(page);
  await expect(page.locator("#messages")).toContainText("The first session");
  await expect(logo(page)).toHaveCount(0);
  // Not any session: the open one may be refreshed meanwhile.
  const session = await holdSession(page, "second");
  await page.evaluate(() => history.pushState({}, "", "/session?id=second.jsonl"));
  await expect(page.locator(".session-loading")).toHaveCSS("opacity", "1");
  await expect(logo(page)).toHaveCount(0);
  await session.release();
  await expect(page.locator("#messages")).toContainText("The second session");
});
