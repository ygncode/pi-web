import type { Page } from "@playwright/test";
import {
  api,
  removeServer,
  seedSession,
  signIn,
  startQuietServer,
} from "../lib/machines";
import { launchServer, reservePort, stopServerAndWait } from "../lib/server";
import { realWorkingDir } from "../lib/sessions";
import { expect, test } from "../lib/test";

// A setting saved elsewhere reaches an open page as an event. A page that has no connection
// at that moment, because it is still loading or lost it, must catch up when it gets one.

test.use({ serviceWorkers: "block" });

const TOKEN = "setting-missed-token";
const THEME = "pi-web-theme";
const theme = (page: Page) => page.evaluate(() => document.documentElement.dataset.theme);

/** Holds what `matches` until release(), however often the page asks. */
async function holdAll(page: Page, matches: (url: URL, method: string) => boolean) {
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  let arrived = () => {};
  const asked = new Promise<void>((resolve) => (arrived = resolve));
  await page.route("**/*", async (route) => {
    const request = route.request();
    if (!matches(new URL(request.url()), request.method())) return route.fallback();
    arrived();
    await released;
    await route.continue().catch(() => {});
  });
  return { asked, release };
}
/** The page's next answer to "what are the settings", however busy the browser is. */
const settingsRead = (page: Page) =>
  page.waitForResponse(
    (answer) => answer.url().endsWith("/api/settings") && answer.request().method() === "GET",
  );
const isEvents = (url: URL) => /\/events$/.test(url.pathname);

for (const path of ["/settings?section=appearance", "/"]) {
  test(`a theme saved while the page is loading, ${path}`, async ({ page }, info) => {
    const server = await startQuietServer(`missed-${info.workerIndex}`, {
      token: TOKEN,
      prepare: (dir) => seedSession(dir, "first.jsonl", realWorkingDir(), "The first session"),
    });
    try {
      const save = (value: string) =>
        api(server, TOKEN, "/api/settings", { body: { settings: { [THEME]: value } } });
      await save("dark");
      await signIn(page, server, TOKEN);
      const events = await holdAll(page, isEvents);
      const loaded = page.waitForResponse((answer) => answer.url().endsWith("/api/settings"));
      await page.goto(server.baseURL + path);
      await (await loaded).finished();
      await events.asked;
      await save("nord");
      const read = settingsRead(page);
      events.release();
      await read;
      await expect.poll(() => theme(page)).toBe("nord");
    } finally {
      await removeServer(server);
    }
  });
}

test("a theme saved while the connection was lost", async ({ page }, info) => {
  let server = await startQuietServer(`lost-${info.workerIndex}`, { token: TOKEN });
  const port = Number(new URL(server.baseURL).port);
  const relaunch = async (on: number) =>
    (server = await launchServer(server.agentDir, on, { token: TOKEN }));
  const save = (value: string) =>
    api(server, TOKEN, "/api/settings", { body: { settings: { [THEME]: value } } });
  try {
    await save("dark");
    await signIn(page, server, TOKEN);
    await page.goto(`${server.baseURL}/settings?section=appearance`);
    // The page hears events now.
    await expect
      .poll(async () => {
        await save("dracula");
        return theme(page);
      })
      .toBe("dracula");
    await stopServerAndWait(server);
    // Saved at another address, where the page does not listen.
    await relaunch(await reservePort());
    await save("nord");
    await stopServerAndWait(server);
    const read = settingsRead(page);
    await relaunch(port);
    // When the browser connects again by itself.
    await read;
    await expect.poll(() => theme(page)).toBe("nord");
  } finally {
    await removeServer(server);
  }
});

test("what the user chooses here stays while its save is on the way", async ({ page }, info) => {
  const server = await startQuietServer(`own-save-${info.workerIndex}`, { token: TOKEN });
  try {
    await api(server, TOKEN, "/api/settings", { body: { settings: { [THEME]: "dark" } } });
    await signIn(page, server, TOKEN);
    const events = await holdAll(page, isEvents);
    const saves = await holdAll(
      page,
      (url, method) => url.pathname === "/api/settings" && method === "POST",
    );
    const loaded = page.waitForResponse((answer) => answer.url().endsWith("/api/settings"));
    await page.goto(`${server.baseURL}/settings?section=appearance`);
    await (await loaded).finished();
    await page.locator(`[data-setting="${THEME}"]`).selectOption("nord");
    await saves.asked;
    await expect.poll(() => theme(page)).toBe("nord");
    const read = settingsRead(page);
    events.release();
    expect((await (await read).json()).settings[THEME]).toBe("dark");
    await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 100)));
    expect(await theme(page)).toBe("nord");
    expect(await page.evaluate((key) => localStorage.getItem(key), THEME)).toBe("nord");
    saves.release();
    await expect
      .poll(async () => (await (await api(server, TOKEN, "/api/settings")).json()).settings[THEME])
      .toBe("nord");
    expect(await theme(page)).toBe("nord");
  } finally {
    await removeServer(server);
  }
});
