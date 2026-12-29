import { rmSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { test, expect } from "../lib/test";
import { startServer, stopServer, type StartedServer } from "../lib/server";
import { LOCALE_KEY } from "../lib/locale";
import { hold } from "../lib/hold";

// Issue #132: a fresh browser origin (empty localStorage) must render the
// language saved on the server, because the live shell injects it via
// <script id="pi-web-settings-boot"> and <html lang>.
//
// The fresh-origin test saves the locale for real. The shared e2e server's
// settings store is read by every parallel spec, so even a brief "es" there
// would flip English assertions elsewhere; it runs against a private pi-web
// instance instead. The save-failure test never changes server state and uses
// the shared server.

const SAVE_FAILED_EN =
  "Could not save the language setting. Check the connection and try again.";

test.use({ serviceWorkers: "block" });

let server: StartedServer;

async function postSettings(settings: Record<string, string>) {
  const res = await fetch(`${server.baseURL}/api/settings`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ settings }),
  });
  if (!res.ok) throw new Error(`POST /api/settings: HTTP ${res.status}`);
}

/** Same host and port, other loopback name, so a separate browser origin. */
function otherOrigin(baseURL: string): string {
  const url = new URL(baseURL);
  url.hostname = url.hostname === "localhost" ? "127.0.0.1" : "localhost";
  return url.origin;
}

function countLoads(page: Page): () => number {
  let loads = 0;
  page.on("load", () => loads++);
  return () => loads;
}

async function selectLanguage(page: Page, code: string) {
  await page.locator('[data-settings-nav="language"]').click();
  await page.locator("[data-setting-locale]").selectOption(code);
}

test.describe("locale boot", () => {
  // One private server for all tests here, so they run in one worker.
  test.describe.configure({ mode: "serial" });

  test.beforeEach(({}, testInfo) => {
    test.skip(
      testInfo.project.name !== "Desktop Chrome",
      "runs a private server and mutates its global locale; run once",
    );
  });

  test.beforeAll(async ({}, testInfo) => {
    if (testInfo.project.name !== "Desktop Chrome") return;
    server = await startServer(`agent-locale-boot-${testInfo.workerIndex}`);
    // Same deterministic seeds global-setup applies to the shared server.
    await postSettings({
      "pi-web:v1:cat:enabled": "false",
      "pi-web:v1:auto-title:enabled": "false",
    });
  });

  test.afterAll(() => {
    if (!server) return;
    stopServer(server.child.pid!);
    rmSync(server.agentDir, { recursive: true, force: true });
  });

  test.afterEach(async () => {
    if (server) await postSettings({ [LOCALE_KEY]: "en" });
  });

  test("a saved language renders first on a fresh origin", async ({
    page,
    browser,
  }) => {
    await page.goto(`${server.baseURL}/settings`);
    await expect(page.locator(".session-header-title")).toHaveText("Settings");

    const saved = page.waitForResponse(
      (r) =>
        r.url().endsWith("/api/settings") && r.request().method() === "POST",
    );
    const reloaded = page.waitForEvent("load");
    await selectLanguage(page, "es");
    expect((await saved).status()).toBe(200);
    await reloaded;
    await expect(page.locator(".session-header-title")).toHaveText("Ajustes");

    const freshOrigin = otherOrigin(server.baseURL);
    expect(freshOrigin).not.toBe(new URL(server.baseURL).origin);
    const context = await browser.newContext();
    try {
      const fresh = await context.newPage();
      // Record the header text from the first frame it appears in, so a
      // render-English-then-switch flicker would fail the test too.
      await fresh.addInitScript(() => {
        const w = window as unknown as { __firstTitle?: string };
        new MutationObserver((_, observer) => {
          const text = document
            .querySelector(".session-header-title")
            ?.textContent?.trim();
          if (text) {
            w.__firstTitle = text;
            observer.disconnect();
          }
        }).observe(document, { childList: true, subtree: true });
      });
      const loads = countLoads(fresh);

      await fresh.goto(`${freshOrigin}/settings`);
      await expect(fresh.locator("html")).toHaveAttribute("lang", "es");
      const boot = JSON.parse(
        (await fresh.locator("#pi-web-settings-boot").textContent()) ?? "{}",
      );
      expect(boot[LOCALE_KEY]).toBe("es");
      await expect(fresh.locator(".session-header-title")).toHaveText(
        "Ajustes",
      );
      expect(
        await fresh.evaluate(
          () => (window as unknown as { __firstTitle?: string }).__firstTitle,
        ),
      ).toBe("Ajustes");
      expect(
        await fresh.evaluate((key) => localStorage.getItem(key), LOCALE_KEY),
      ).toBe("es");

      await fresh.waitForTimeout(2000);
      expect(loads(), "settings page must not reload itself").toBe(1);

      if (process.env.E2E_SCREENSHOT_DIR) {
        await fresh.screenshot({
          path: join(process.env.E2E_SCREENSHOT_DIR, "fresh-origin-es.png"),
          fullPage: true,
        });
      }

      // "/" redirects to the latest session.
      await fresh.goto(`${freshOrigin}/`);
      await expect(fresh).toHaveURL(/\/session\?id=/);
      await expect(fresh.locator("html")).toHaveAttribute("lang", "es");
      await expect(
        fresh.locator(".session-header-bar [data-manage-projects-btn]"),
      ).toContainText("Gestionar proyectos");
      await fresh.waitForTimeout(2000);
      expect(loads(), "session page must not reload itself").toBe(2);
    } finally {
      await context.close();
    }
  });

  // The server announces the new language to every page before it answers the save.
  test("the page reloads after the answer to the save, not on the announcement", async ({
    page,
  }) => {
    await page.goto(`${server.baseURL}/settings`);
    await expect(page.locator(".session-header-title")).toHaveText("Settings");
    const loads = countLoads(page);
    const save = await hold(
      page,
      (r) => r.url().endsWith("/api/settings") && r.method() === "POST",
    );
    await selectLanguage(page, "es");
    await save.arrived;
    await expect
      .poll(() => page.evaluate((key) => localStorage.getItem(key), LOCALE_KEY))
      .toBe("es");
    await page.waitForTimeout(500);
    expect(loads(), "the answer is still on its way").toBe(0);
    await expect(page.locator("[data-custom-languages-status]")).toBeHidden();

    const reloaded = page.waitForEvent("load");
    await Promise.all([reloaded, save.release().catch(() => {})]); // the reload ends its page
    await expect(page.locator(".session-header-title")).toHaveText("Ajustes");
  });

  test("a failed save keeps the page and the old language", async ({
    page,
  }) => {
    await page.route("**/api/settings", (route) =>
      route.request().method() === "POST"
        ? route.fulfill({ status: 500, body: "boom" })
        : route.fallback(),
    );
    await page.goto("/settings");
    const loads = countLoads(page);
    await expect(page.locator(".session-header-title")).toHaveText("Settings");

    const rejected = page.waitForResponse(
      (r) =>
        r.url().endsWith("/api/settings") && r.request().method() === "POST",
    );
    await selectLanguage(page, "es");
    expect((await rejected).status()).toBe(500);

    const status = page.locator("[data-custom-languages-status]");
    await expect(status).toHaveText(SAVE_FAILED_EN);
    await expect(status).toHaveClass(/is-error/);
    await expect(page.locator("[data-setting-locale]")).toHaveValue("en");
    await page.waitForTimeout(1500);
    expect(loads(), "a failed save must not reload").toBe(0);
    await expect(page.locator(".session-header-title")).toHaveText("Settings");

    const serverSettings = await (
      await page.request.get("/api/settings")
    ).json();
    expect(serverSettings.settings[LOCALE_KEY]).toBe("en");
  });
});
