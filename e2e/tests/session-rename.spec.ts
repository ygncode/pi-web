import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { fakeVisualViewport, setVisualViewport } from "../lib/keyboard";
import { answerRename } from "../lib/rename";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import {
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeIdleSession,
} from "../lib/sessions";

// Renaming asks in the in-app dialog, not a native prompt(), from the row menu
// in the sidebar (the drawer on mobile layouts) and from the session's menu.

// On WebKit the service worker hides requests from page.route().
test.use({ serviceWorkers: "block" });

test.describe("renaming a session", () => {
  let openId: string;
  let otherId: string;
  let cwd: string;
  let nativeDialogs: number;

  const file = (dir: string, id: string) =>
    readFileSync(join(dir, "--home-user-demo-project--", id), "utf8");
  const row = (page: Page, id: string) =>
    page.locator(`#sidebar a[href="/session?id=${id}"]`).filter({ visible: true });
  const dialog = (page: Page) => page.getByRole("dialog", { name: "Rename session" });
  const field = (page: Page) => dialog(page).getByRole("textbox");

  test.beforeEach(async ({ page, sessionsDir }, testInfo) => {
    cwd = realWorkingDir();
    const seed = (prefix: string, name: string) => {
      const { entries, lastId } = buildSession({ cwd });
      return writeIdleSession(sessionsDir, uniqueSessionName(testInfo, prefix), [
        ...entries,
        { type: "session_info", id: `${lastId}-n`, parentId: lastId, name },
      ]);
    };
    openId = seed("rename-open", "Open one");
    otherId = seed("rename-other", "Other one");
    nativeDialogs = 0;
    page.on("dialog", (native) => {
      nativeDialogs += 1;
      return native.dismiss();
    });
    await fakeVisualViewport(page);
    await collapseScratchpad(page);
  });

  test.afterEach(() => expect(nativeDialogs).toBe(0));

  async function open(page: Page, tab: "projects" | "sessions" = "sessions") {
    await page.addInitScript((value) => {
      localStorage.setItem("pi-web:v1:left-sidebar-tab", value);
    }, tab);
    await page.goto(`/session?id=${openId}`);
    await expect(page.locator("#session-header-title")).toHaveText("Open one");
  }

  async function chooseRename(page: Page, id: string) {
    if (await isMobileLayout(page)) await page.locator("#tree-toggle").click();
    await expect(row(page, id)).toBeVisible();
    await row(page, id).hover();
    await row(page, id).locator("xpath=..").locator(".row-menu-button").click();
    await page.getByRole("menuitem", { name: "Rename" }).click();
    await expect(field(page)).toBeFocused();
  }

  for (const tab of ["projects", "sessions"] as const) {
    test(`from the ${tab} tab: typing replaces the name and Enter saves`, async ({
      page,
      sessionsDir,
    }) => {
      await open(page, tab);
      await chooseRename(page, otherId);
      await expect(field(page)).toHaveValue("Other one");
      await page.keyboard.type("Typed over");
      await page.keyboard.press("Enter");
      await expect(dialog(page)).toHaveCount(0);
      await expect(row(page, otherId)).toContainText("Typed over");
      await expect(row(page, otherId).locator("xpath=..").locator(".row-menu-button")).toBeFocused();
      expect(file(sessionsDir, otherId)).toContain('"Typed over"');
      await expect(page.locator("#session-header-title")).toHaveText("Open one");
    });
  }

  test("from the session's menu", async ({ page, sessionsDir }) => {
    await open(page);
    await page.locator("#command-menu-btn").click();
    // With the keyboard: the Enter that chooses it must not save as well.
    await page.locator('[data-action="rename"]').filter({ visible: true }).press("Enter");
    await expect(field(page)).toBeFocused();
    await expect(field(page)).toHaveValue("Open one");
    await answerRename(page, "From the menu");
    await expect(page.locator("#session-header-title")).toHaveText("From the menu");
    await expect(page.locator("#command-menu-btn")).toBeFocused();
    expect(file(sessionsDir, openId)).toContain('"From the menu"');
  });

  test("Escape, Cancel, a click outside and an unchanged name change nothing", async ({
    page,
    sessionsDir,
  }) => {
    await open(page);
    await chooseRename(page, otherId);
    const before = file(sessionsDir, otherId);
    const chooseAgain = async () => {
      await row(page, otherId).locator("xpath=..").locator(".row-menu-button").click();
      await page.getByRole("menuitem", { name: "Rename" }).click();
      await expect(field(page)).toHaveValue("Other one");
    };
    await field(page).fill("Not this");
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toHaveCount(0);

    await chooseAgain();
    await field(page).fill("Not this");
    await dialog(page).getByRole("button", { name: "Cancel" }).click();
    await expect(dialog(page)).toHaveCount(0);

    await chooseAgain();
    await field(page).fill("Not this");
    // Selecting text with the mouse and letting go outside is not a click there.
    const box = (await field(page).boundingBox())!;
    await page.mouse.move(box.x + 40, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(4, 4);
    await page.mouse.up();
    await expect(dialog(page)).toBeVisible();
    await page.mouse.click(4, 4);
    await expect(dialog(page)).toHaveCount(0);

    for (const name of ["Other one", "  "]) {
      await chooseAgain();
      await field(page).fill(name);
      await page.keyboard.press("Enter");
      await expect(dialog(page)).toHaveCount(0);
    }
    expect(file(sessionsDir, otherId)).toBe(before);
  });

  test("a failed rename keeps the typed name, and can be tried again", async ({ page }) => {
    await open(page);
    await chooseRename(page, otherId);
    await page.route("**/api/rename-session*", (route) =>
      route.fulfill({ status: 502, json: { error: "disk is full" } }),
    );
    await answerRename(page, "Worth keeping");
    await expect(dialog(page).getByRole("alert")).toHaveText("Rename failed: disk is full");
    await expect(field(page)).toHaveValue("Worth keeping");
    await page.unroute("**/api/rename-session*");
    await dialog(page).getByRole("button", { name: "Rename", exact: true }).click();
    await expect(dialog(page)).toHaveCount(0);
    await expect(row(page, otherId)).toContainText("Worth keeping");
  });

  test("page shortcuts and list updates leave it alone", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    await open(page);
    await chooseRename(page, otherId);
    const bodyClass = (await page.locator("body").getAttribute("class"))!;
    const theme = await page.locator("html").getAttribute("data-theme");
    const typed = "jk ggGI atop";
    await page.keyboard.type(typed);
    for (const key of ["b", "/", "Shift+L", "Shift+N"]) await page.keyboard.press(`Control+${key}`);
    const arrived = writeIdleSession(
      sessionsDir,
      uniqueSessionName(testInfo, "rename-new"),
      buildSession({ cwd }).entries,
    );
    await page.request.post(`/api/rename-session?id=${otherId}`, {
      data: { name: "Named elsewhere" },
    });
    await expect(row(page, arrived)).toBeVisible();
    await expect(row(page, otherId)).toContainText("Named elsewhere");
    await expect(field(page)).toBeFocused();
    await expect(field(page)).toHaveValue(typed);
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme!);
    await expect(page.locator(".shortcuts-palette")).toHaveCount(0);
    await expect(page.locator("body")).toHaveClass(bodyClass);
    await page.keyboard.press("Enter");
    await expect(row(page, otherId)).toContainText(typed);
  });

  test("stays above the on-screen keyboard and does not make iOS zoom", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name === "Desktop Firefox",
      "no Firefox with an overlaying keyboard: iOS browsers are all WebKit",
    );
    await open(page);
    await chooseRename(page, otherId);
    const fontSize = await field(page).evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(fontSize).toBeGreaterThanOrEqual(16);
    const expectAbove = async (height: number, offsetTop = 0) => {
      await setVisualViewport(page, { height, offsetTop });
      const parts = [field(page), dialog(page).getByRole("button", { name: "Rename" })];
      await expect(async () => {
        for (const part of [dialog(page), ...parts]) {
          const box = (await part.boundingBox())!;
          expect(box.y).toBeGreaterThanOrEqual(offsetTop);
          expect(box.y + box.height).toBeLessThanOrEqual(offsetTop + height);
        }
      }).toPass({ timeout: 5000 });
    };
    const layoutHeight = await page.evaluate(() => document.documentElement.clientHeight);
    await expectAbove(Math.round(layoutHeight * 0.47));
    await expectAbove(Math.round(layoutHeight * 0.47), 60);
    // A phone turned on its side.
    await page.setViewportSize({ width: 844, height: 390 });
    await expectAbove(160);
  });
});
