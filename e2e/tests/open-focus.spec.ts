import type { Page } from "@playwright/test";
import { lowDensityInWebKit } from "../lib/density";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import {
  addRemote,
  openSidebar,
  removeServer,
  removeTwoMachines,
  seedSession,
  signIn,
  startQuietServer,
  startTwoMachines,
  switchMachine,
  type TwoMachines,
} from "../lib/machines";
import type { StartedServer } from "../lib/server";
import {
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeIdleSession,
} from "../lib/sessions";

test.use(lowDensityInWebKit);
// With a service worker, Playwright's WebKit sometimes starts a second process for the page when
// it goes back right after a session was opened. The page then stands still: no timer runs, and
// nothing reaches the server. See "Back and forward in WebKit" in docs/dev/e2e-testing.md.
test.use({ serviceWorkers: "block" });

// What has the focus after a session opened. No emulator shows an on-screen
// keyboard; a phone opens it only for a focused text field, so the focus is checked.

const SETTING = "pi-web:v1:touch-focus:enabled";
const FIRST = "first.jsonl";
const SECOND = "second.jsonl";

const isTouch = (page: Page) => page.evaluate(() => matchMedia("(pointer: coarse)").matches);
const sessionUrl = (id: string) => `/session?id=${id}`;
const row = (page: Page, id: string) =>
  page.locator(`#sidebar .sidebar-session-row[href="${sessionUrl(id)}"]`);

async function expectOpened(page: Page, text: string, target: "box" | "conversation") {
  await expect(page.locator("#messages")).toContainText(text);
  await expect(page.locator(target === "box" ? "#pi-chat-message" : "#content")).toBeFocused();
}

test.beforeEach(async ({ page }) => {
  await collapseScratchpad(page);
  await page.addInitScript(() => localStorage.setItem("pi-web:v1:left-sidebar-tab", "sessions"));
});

test.describe("on one computer", () => {
  // The setting is server-wide, and "/" opens the newest session.
  let server: StartedServer | undefined;

  test.beforeEach(async ({}, testInfo) => {
    const cwd = realWorkingDir();
    server = await startQuietServer(`open-focus-${testInfo.workerIndex}`, {
      prepare: (dir) => {
        seedSession(dir, FIRST, cwd, "First session");
        seedSession(dir, SECOND, cwd, "Second session");
      },
    });
  });
  test.afterEach(() => removeServer(server));

  test("the conversation gets it on a touch screen, the message box elsewhere", async ({
    page,
  }) => {
    await page.goto(server!.baseURL + sessionUrl(FIRST));
    const target = (await isTouch(page)) ? "conversation" : "box";
    await expectOpened(page, "First session", target);

    await test.step("sidebar", async () => {
      await openSidebar(page);
      await row(page, SECOND).click();
      await expectOpened(page, "Second session", target);
    });
    await test.step("back and forward", async () => {
      await page.goBack();
      await expectOpened(page, "First session", target);
      await page.goForward();
      await expectOpened(page, "Second session", target);
    });
    await test.step("search in the sidebar, whose field had the focus", async () => {
      await openSidebar(page);
      const search = page.locator("#sidebar-sessions-panel .sidebar-search");
      await search.fill("First");
      await row(page, FIRST).click();
      await expectOpened(page, "First session", target);
      await openSidebar(page);
      await search.fill("");
      if (await isMobileLayout(page)) await page.locator("#sidebar-close").click();
    });
    await test.step("command palette", async () => {
      await page.evaluate(() => (window as any).__piOpenSessionPalette());
      await page.locator("#session-palette-search").fill("Second");
      await page.locator("#session-palette-search").press("Enter");
      await expectOpened(page, "Second session", target);
    });
    await test.step("reload", async () => {
      await page.reload();
      await expectOpened(page, "Second session", target);
    });
    await test.step("archiving the open session", async () => {
      await openSidebar(page);
      await row(page, SECOND).locator("xpath=..").locator(".row-menu-button").click();
      await page.getByRole("menuitem", { name: "Archive" }).click();
      await expectOpened(page, "First session", target);
    });
  });

  test("a new session is for typing: its message box gets it once", async ({ page }) => {
    await page.goto(server!.baseURL + sessionUrl(FIRST));
    const target = (await isTouch(page)) ? "conversation" : "box";
    await expectOpened(page, "First session", target);

    await page.locator("#new-session-header-btn").click();
    await expect(page).not.toHaveURL(new RegExp(FIRST));
    await expect(page.locator("#pi-chat-message")).toBeFocused();
    // Not the name of its file, which is all the server knows.
    await expect(page.locator("#session-header-title")).toHaveText("New session");
    await expect(page).toHaveTitle(/New session/);
    await expect(page.locator("#sidebar .sidebar-session-title").first()).toHaveText("New session");

    await page.goBack();
    await expectOpened(page, "First session", target);
    await page.goForward();
    await expect(page.locator("#messages")).not.toContainText("First session");
    await expect(
      page.locator(target === "box" ? "#pi-chat-message" : "#content"),
    ).toBeFocused();
  });

  test("the setting gives it to the message box, and a tap always does", async ({ page }) => {
    await page.goto(server!.baseURL + sessionUrl(FIRST));
    await expect(page.locator("#messages")).toContainText("First session");
    await page.locator("#content").focus();
    await page.locator("#pi-chat-message").click();
    await expect(page.locator("#pi-chat-message")).toBeFocused();

    await page.goto(`${server!.baseURL}/settings?section=sessionDisplay`);
    const toggle = page.locator(`[data-setting="${SETTING}"]`);
    await expect(toggle).not.toBeChecked();
    const saved = page.waitForResponse((response) => response.request().method() === "POST");
    await page.locator(".settings-toggle", { has: toggle }).click();
    expect((await saved).ok()).toBe(true);

    await page.goto(server!.baseURL + sessionUrl(FIRST));
    await expectOpened(page, "First session", "box");
    await openSidebar(page);
    await row(page, SECOND).click();
    await expectOpened(page, "Second session", "box");
  });
});

test.describe("on another machine", () => {
  let machines: TwoMachines;

  test.beforeEach(async ({ page }, testInfo) => {
    const cwd = realWorkingDir();
    machines = await startTwoMachines(`open-focus-${testInfo.workerIndex}`, {
      hub: (dir) => seedSession(dir, FIRST, cwd, "On the hub"),
      remote: (dir) => seedSession(dir, SECOND, cwd, "On the remote"),
    });
    await addRemote(machines);
    await signIn(page, machines.hub);
  });
  test.afterEach(() => removeTwoMachines(machines));

  test("the same holds when its session opens", async ({ page }) => {
    await page.goto(machines.hub.baseURL + sessionUrl(FIRST));
    const target = (await isTouch(page)) ? "conversation" : "box";
    await expectOpened(page, "On the hub", target);
    await switchMachine(page, "pirc");
    await expectOpened(page, "On the remote", target);
  });
});

test("the main pointer decides, not the width of the window", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const id = writeIdleSession(
    sessionsDir,
    uniqueSessionName(testInfo, "open-focus"),
    buildSession({ cwd: realWorkingDir() }).entries,
  );
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(sessionUrl(id));
    expect(await isMobileLayout(page)).toBe(width === 390);
    await expectOpened(page, "Initial reply.", (await isTouch(page)) ? "conversation" : "box");
  }
});
