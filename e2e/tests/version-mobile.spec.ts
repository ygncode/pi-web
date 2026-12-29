import type { Locator, Page } from "@playwright/test";
import { test, expect, collapseScratchpad, isMobileLayout, openFixtureSession } from "../lib/test";
import {
  addRemote,
  api,
  HUB_TOKEN,
  REMOTE_ID,
  REMOTE_TOKEN,
  removeTwoMachines,
  seedSession,
  signIn,
  startRun,
  startTwoMachines,
  type TwoMachines,
} from "../lib/machines";
import { realWorkingDir } from "../lib/sessions";

// The Version row of the session menu and its window on phones and on iPads in
// portrait. Every answer about versions is made up: nothing is installed.

// On WebKit the service worker hides requests from page.route().
test.use({ serviceWorkers: "block" });

const LONG_CHANGELOG = Array.from(
  { length: 80 },
  (_, i) => `- Change number ${i + 1}, with some words about what it does`,
).join("\n");

const UP_TO_DATE = {
  current: "v1.0.0",
  latest: "v1.0.0",
  hasUpdate: false,
  isDev: false,
  canRestart: true,
};
const UPDATE = { ...UP_TO_DATE, latest: "v1.1.0", hasUpdate: true, changelog: LONG_CHANGELOG };

interface Answers {
  version: object;
  update?: { status: number; body: object; until?: Promise<void> };
}

/** Fakes the version endpoints, with nothing running. Returns the paths of the writes the page sent. */
async function fakeVersion(page: Page, answers: Answers): Promise<string[]> {
  const writes: string[] = [];
  // Sessions of other tests run on the shared server.
  await page.route("**/api/metrics", (route) => route.fulfill({ json: { workers: [] } }));
  await page.route(/\/api\/(version|check-update|update|restart)$/, async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (route.request().method() === "POST") writes.push(path);
    if (path.endsWith("/api/update")) {
      const { status = 200, body = {}, until } = answers.update ?? {};
      await until;
      await route.fulfill({ status, json: body });
    } else if (path.endsWith("/api/restart")) {
      await route.fulfill({ json: { status: "restarting" } });
    } else {
      await route.fulfill({ json: answers.version });
    }
  });
  return writes;
}

async function openSession(page: Page) {
  await collapseScratchpad(page);
  await openFixtureSession(page, "demo");
  test.skip(!(await isMobileLayout(page)), "the desktop window is covered by version.spec.ts");
}

const versionRow = (page: Page) => page.locator("#mobile-command-panel [data-version-row]");

async function openWindow(page: Page): Promise<Locator> {
  await page.locator("#command-menu-btn").click();
  await versionRow(page).click();
  return openedWindow(page);
}

async function openedWindow(page: Page): Promise<Locator> {
  const sheet = page.getByRole("dialog", { name: "Version", exact: true });
  await expect(sheet).toHaveClass(/\bopen\b/);
  await expect(sheet).toBeFocused();
  return sheet;
}

const button = (sheet: Locator, name: string) => sheet.getByRole("button", { name, exact: true });
const historyMarker = (page: Page) => page.evaluate(() => history.state?.__piSheet);

test.describe("version on a phone", () => {
  test("the menu shows the version and scrolls to it on a small phone", async ({ page }) => {
    await fakeVersion(page, { version: UPDATE });
    await openSession(page);
    await page.setViewportSize({ width: 320, height: 480 });
    await page.locator("#command-menu-btn").click();

    const row = versionRow(page);
    await expect(row).toHaveText(/Version\s*v1\.0\.0 → v1\.1\.0/);
    await expect(row).toHaveClass(/\bhas-update\b/);
    await row.scrollIntoViewIfNeeded();
    await expect(row).toBeInViewport({ ratio: 1 });
    await row.click();
    await openedWindow(page);
  });

  test("a long changelog scrolls between the X and the buttons", async ({ page }) => {
    await fakeVersion(page, { version: UPDATE });
    await openSession(page);
    const sheet = await openWindow(page);

    const reachable = async () => {
      for (const name of ["Close", "Update & Restart", "Later"]) {
        await expect(button(sheet, name)).toBeInViewport({ ratio: 1 });
        const box = (await button(sheet, name).boundingBox())!;
        expect(Math.round(box.height)).toBeGreaterThanOrEqual(44);
      }
    };
    await reachable();
    const lastChange = sheet.getByText("Change number 80,");
    await expect(lastChange).not.toBeInViewport();
    await sheet.locator(".version-modal-body").evaluate((el) => (el.scrollTop = el.scrollHeight));
    await expect(lastChange).toBeInViewport({ ratio: 1 });
    await reachable();

    const box = (await button(sheet, "Close").boundingBox())!;
    expect({ width: box.width, height: box.height }).toEqual({ width: 44, height: 44 });
  });

  test("the window is clear of the notch and the home bar", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "Mobile Chrome", "only Chromium can report a notch");
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 59, bottom: 34 } });
    await fakeVersion(page, { version: UPDATE });
    await openSession(page);
    const sheet = await openWindow(page);
    const height = page.viewportSize()!.height;
    await expect
      .poll(async () => {
        const later = (await button(sheet, "Later").boundingBox())!;
        return height - later.y - later.height;
      })
      .toBeGreaterThanOrEqual(34);
    expect((await sheet.boundingBox())!.y).toBeGreaterThanOrEqual(59);
  });

  for (const way of ["X", "Later", "backdrop", "Escape", "back"] as const) {
    test(`closes with ${way} and leaves the history and the focus right`, async ({ page }) => {
      await fakeVersion(page, { version: UPDATE });
      await openSession(page);
      const url = page.url();

      // Twice: an entry left behind by the first round would show in the second.
      for (let round = 0; round < 2; round++) {
        const sheet = await openWindow(page);
        expect(await historyMarker(page)).toBeTruthy();
        if (way === "X") await button(sheet, "Close").click();
        else if (way === "Later") await button(sheet, "Later").click();
        else if (way === "backdrop") await page.mouse.click(20, 20);
        else if (way === "Escape") await page.keyboard.press("Escape");
        else await page.evaluate(() => history.back());
        await expect(sheet).toHaveCount(0);
        await expect.poll(() => historyMarker(page)).toBeUndefined();
        expect(page.url()).toBe(url);
        await expect(page.locator("#command-menu-btn")).toBeFocused();
      }
    });
  }

  test("checks for updates and then offers the new version", async ({ page }) => {
    const answers: Answers = { version: UP_TO_DATE };
    const writes = await fakeVersion(page, answers);
    await openSession(page);
    const sheet = await openWindow(page);
    await expect(sheet).toContainText("pi-web v1.0.0");
    await expect(sheet).toContainText("You're on the latest version.");

    answers.version = UPDATE;
    await button(sheet, "Check for updates").click();
    await expect(button(sheet, "Update & Restart")).toBeInViewport({ ratio: 1 });
    expect(writes).toEqual(["/api/check-update"]);
  });

  test("shows a failed update, and can be closed after it", async ({ page }) => {
    const error = `npm error ${"/a/long/path/without/spaces".repeat(20)}`;
    await fakeVersion(page, { version: UPDATE, update: { status: 500, body: { error } } });
    await openSession(page);
    const sheet = await openWindow(page);
    await button(sheet, "Update & Restart").click();

    const status = sheet.locator(".version-modal-status");
    await expect(status).toContainText("Update failed: npm error");
    await expect(status).toBeInViewport({ ratio: 1 });
    expect(await sheet.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    await expect(button(sheet, "Update & Restart")).toBeEnabled();
    await expect(button(sheet, "Later")).toBeInViewport({ ratio: 1 });
    await button(sheet, "Close").click();
    await expect(sheet).toHaveCount(0);
  });

  test("stays open during an update, then loads the page again", async ({ page }) => {
    let finishInstall = () => {};
    const until = new Promise<void>((resolve) => (finishInstall = resolve));
    const answers: Answers = { version: UPDATE, update: { status: 200, body: {}, until } };
    const writes = await fakeVersion(page, answers);
    await openSession(page);
    const url = page.url();
    const entries = await page.evaluate(() => history.length);
    const sheet = await openWindow(page);
    await button(sheet, "Update & Restart").click();

    const status = sheet.locator(".version-modal-status");
    await expect(status).toHaveText("Installing update…");
    await expect(status).toBeInViewport({ ratio: 1 });
    await expect(button(sheet, "Close")).toBeDisabled();
    await page.keyboard.press("Escape");
    await page.mouse.click(20, 20);
    await page.evaluate(() => history.back());
    await expect.poll(() => historyMarker(page)).toBeTruthy();
    await expect(sheet).toHaveClass(/\bopen\b/);

    answers.version = { ...UP_TO_DATE, current: "v1.1.0", latest: "v1.1.0" };
    const reloaded = page.waitForEvent("load");
    finishInstall();
    await expect(status).toHaveText("Reconnecting…");
    await reloaded;
    expect(writes).toEqual(["/api/update", "/api/restart"]);
    expect(page.url()).toBe(url);
    // The window's own entry is not the one that was loaded again.
    expect(await historyMarker(page)).toBeUndefined();
    expect(await page.evaluate(() => history.length)).toBe(entries + 1);
    await expect(page.locator("#messages")).toBeVisible();
    await page.locator("#command-menu-btn").click();
    await expect(versionRow(page)).toHaveText(/Version\s*v1\.1\.0$/);
  });

  test("Settings → About opens the same window", async ({ page }) => {
    await fakeVersion(page, { version: UPDATE });
    await page.goto("/settings?section=about");
    test.skip(!(await isMobileLayout(page)), "mobile-only window");
    await page.locator(".settings-section [data-version-row]").click();
    const sheet = await openedWindow(page);
    await expect(button(sheet, "Update & Restart")).toBeInViewport({ ratio: 1 });
    await page.evaluate(() => history.back());
    await expect(sheet).toHaveCount(0);
    await expect(page).toHaveURL(/\/settings\?section=about/);
  });
});

test.describe("version on another machine's session page", () => {
  let machines: TwoMachines | undefined;
  test.describe.configure({ timeout: 90_000 });

  test.afterEach(async () => {
    await removeTwoMachines(machines);
    machines = undefined;
  });

  test("is this pi-web's own version, and names it and counts its sessions", async ({ page }, testInfo) => {
    test.skip(
      !["Desktop Chrome", "Mobile Chrome"].includes(testInfo.project.name),
      "one project per layout",
    );
    const id = "remote-version.jsonl";
    const other = "remote-other.jsonl";
    const own = "hub-own.jsonl";
    machines = await startTwoMachines(`version-${testInfo.workerIndex}`, {
      hub: (dir) => seedSession(dir, own, realWorkingDir(), "Session on this machine"),
      remote: (dir) => {
        seedSession(dir, id, realWorkingDir(), "Session on the other machine");
        seedSession(dir, other, realWorkingDir(), "Second session there");
      },
    });
    await addRemote(machines);
    // One runs here and two there, so that a count of the wrong machine shows.
    await startRun(machines.hub, HUB_TOKEN, own, "[[slow:held]] here");
    await startRun(machines.remote, REMOTE_TOKEN, id, "[[slow:held]] there");
    await startRun(machines.remote, REMOTE_TOKEN, other, "[[slow:held]] there");
    await signIn(page, machines.hub);
    await collapseScratchpad(page);

    const asked: string[] = [];
    page.on("request", (request) => asked.push(new URL(request.url()).pathname));
    const failure = { status: 500, body: { error: "made up" } };
    await fakeVersion(page, { version: UPDATE, update: failure });
    await page.unroute("**/api/metrics");
    const { self } = await (await api(machines.hub, HUB_TOKEN, "/api/machines")).json();
    await page.goto(`${machines.hub.baseURL}/m/${REMOTE_ID}/session?id=${id}`);
    await expect(page.locator("#messages")).toContainText("Session on the other machine");

    await page.locator("#command-menu-btn").click();
    await page.locator("[data-version-row]").filter({ visible: true }).click();
    await expect(page.getByText(`Update pi-web on ${self.name}?`)).toBeVisible();
    await expect(page.getByText("Running sessions that will be stopped: 1.")).toBeVisible();
    await page.getByRole("button", { name: "Update & Restart" }).click();
    await expect(page.getByText("Update failed: made up")).toBeVisible();
    expect(asked.filter((path) => /\/api\/(version|update)$/.test(path))).toEqual([
      "/api/version",
      "/api/update",
    ]);
  });
});
