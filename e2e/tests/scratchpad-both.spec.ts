import type { Page } from "@playwright/test";
import { lowDensityInWebKit } from "../lib/density";
import { collapseScratchpad, editNotes, expect, test } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// The user types in the notes while pi, or another window, changes them.

// On WebKit the service worker hides requests from page.route().
test.use({ serviceWorkers: "block", ...lowDensityInWebKit });

const START = "milk\nbread\neggs";
const textarea = (page: Page) => page.locator("#scratchpad-textarea");
const conflict = (page: Page) => page.locator(".scratchpad-conflict");

let cwd: string;
let path: string;

const read = async (page: Page): Promise<{ content: string; version: string }> =>
  (await page.request.get(`/api/scratchpad?project=${encodeURIComponent(cwd)}`)).json();
const stored = async (page: Page) => (await read(page)).content;
/** What `pi-web-ctl notes replace` sends. */
const replace = async (page: Page, content: string) => {
  const { version } = await read(page);
  const saved = await page.request.post("/api/scratchpad", {
    data: { project: cwd, content, mode: "replace", version },
  });
  expect(saved.ok(), await saved.text()).toBe(true);
};

/** Holds back what the page saves until the returned function is called. */
async function holdSaves(page: Page) {
  let letGo = () => {};
  const released = new Promise<void>((resolve) => (letGo = resolve));
  await page.route("**/api/scratchpad", async (route) => {
    await released;
    await route.fallback();
  });
  return letGo;
}

async function open(page: Page) {
  await collapseScratchpad(page);
  await page.goto(path);
  await page.locator("#toggle-right-sidebar-btn").click();
}

test.beforeEach(async ({ page, sessionsDir }, testInfo) => {
  cwd = realWorkingDir();
  const id = writeIdleSession(
    sessionsDir,
    uniqueSessionName(testInfo, "notes"),
    buildSession({ cwd }).entries,
  );
  path = `/session?id=${encodeURIComponent(id)}`;
  await replace(page, START);
  await open(page);
  await expect(textarea(page)).toHaveValue(START);
  await editNotes(page);
});

test("changes of different lines are merged while the user goes on typing", async ({ page }) => {
  const letSavesGo = await holdSaves(page);
  await textarea(page).focus();
  await page.keyboard.press("ControlOrMeta+End");
  await page.keyboard.type(", twelve");
  // pi read the notes before that and saves now.
  await replace(page, "tea\n" + START);
  letSavesGo();
  await page.keyboard.type(" of them");
  const both = "tea\nmilk\nbread\neggs, twelve of them";
  await expect(textarea(page)).toHaveValue(both);
  await expect.poll(() => stored(page)).toBe(both);
  // The cursor is still at the end of the word.
  await page.keyboard.type("!");
  await expect(textarea(page)).toHaveValue(`${both}!`);
  await expect(textarea(page)).toBeFocused();
  await expect(conflict(page)).toBeHidden();
});

test("a line that both changed is there twice, and the notes say so", async ({ page }) => {
  const letSavesGo = await holdSaves(page);
  await textarea(page).fill("milk\nrye bread\neggs");
  await replace(page, "milk\nwhite bread\neggs");
  letSavesGo();
  await expect(conflict(page)).toBeVisible();
  await expect(textarea(page)).toHaveValue(/rye bread[^]*white bread/);
  await expect.poll(() => stored(page)).toMatch(/rye bread[^]*white bread/);

  await page.reload();
  // Every load starts with the sidebar closed here.
  await page.locator("#toggle-right-sidebar-btn").click();
  await expect(conflict(page)).toBeVisible();
  await editNotes(page);
  await textarea(page).fill("milk\nrye bread\neggs");
  await expect(conflict(page)).toBeHidden();
  await expect.poll(() => stored(page)).toBe("milk\nrye bread\neggs");
});

test("text that could not be saved comes back after the page was closed", async ({ page }) => {
  await page.route("**/api/scratchpad", (route) => route.abort("connectionrefused"));
  await textarea(page).fill(`${START}\nunsaved`);
  await expect(page.locator("#scratchpad-status")).toHaveText("Save failed");
  await replace(page, "tea\n" + START);
  await page.goto("about:blank");
  await page.unroute("**/api/scratchpad");

  await page.goto(path);
  const both = `tea\n${START}\nunsaved`;
  await expect(textarea(page)).toHaveValue(both);
  await expect.poll(() => stored(page)).toBe(both);
});

test("notes cleared by accident while offline and restored stay there", async ({ page }) => {
  await page.route("**/api/scratchpad", (route) => route.abort("connectionrefused"));
  await textarea(page).focus();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Delete");
  const status = page.locator("#scratchpad-status");
  await expect(status).toHaveText("Save failed");
  await page.keyboard.press("ControlOrMeta+Z");
  await expect(textarea(page)).toHaveValue(START);
  await page.unroute("**/api/scratchpad");
  await expect(status).toHaveText("Saved", { timeout: 25_000 });

  await page.goto("about:blank");
  await page.goto(path);
  await expect(textarea(page)).toHaveValue(START);
  // An old draft would be saved right after the notes have loaded.
  await page.waitForTimeout(1_500);
  await expect(textarea(page)).toHaveValue(START);
  expect(await stored(page)).toBe(START);
});

test("a line restored after a save whose answer got lost is there again", async ({ page }) => {
  let isOffline = false;
  await page.route("**/api/scratchpad?*", (route) =>
    isOffline ? route.abort("connectionrefused") : route.fallback(),
  );
  await page.route("**/api/scratchpad", async (route) => {
    if (!isOffline) await route.fetch(); // it arrives
    isOffline = true;
    await route.abort("connectionreset");
  });
  await textarea(page).focus();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Delete");
  await expect(page.locator("#scratchpad-status")).toHaveText("Save failed");
  expect(await stored(page)).toBe("");
  await page.keyboard.press("ControlOrMeta+Z");
  await expect(textarea(page)).toHaveValue(START);

  await page.goto("about:blank");
  await page.unrouteAll({ behavior: "wait" });
  await page.goto(path);
  await expect(textarea(page)).toHaveValue(START);
  await expect.poll(() => stored(page)).toBe(START);
});

test("text that an older pi-web-ctl overwrites is told and can be read", async ({ page }) => {
  await textarea(page).fill(`${START}\nmy wish`);
  await expect.poll(() => stored(page)).toBe(`${START}\nmy wish`);
  const saved = await page.request.post("/api/scratchpad", {
    data: { project: cwd, content: "only from pi", mode: "replace" },
  });
  expect((await saved.json()).warning).toContain("kept");
  await expect(textarea(page)).toHaveValue("only from pi");
  const notice = page.locator(".scratchpad-replaced");
  await expect(notice).toBeVisible();
  await notice.getByRole("button", { name: "Show the text" }).click();
  await expect(notice.locator("pre")).toHaveText(`${START}\nmy wish`);
  await notice.getByRole("button", { name: "Close" }).click();
  await expect(notice).toHaveCount(0);
  await page.reload();
  await page.locator("#toggle-right-sidebar-btn").click();
  await expect(textarea(page)).toHaveValue("only from pi");
  await expect(notice).toHaveCount(0);
});

test("two windows keep what was typed in both", async ({ page, context }) => {
  const other = await context.newPage();
  await open(other);
  await expect(textarea(other)).toHaveValue(START);
  await editNotes(other);
  await textarea(page).fill(`${START}\nfrom the first`);
  await textarea(other).fill(`from the second\n${START}`);
  const both = `from the second\n${START}\nfrom the first`;
  await expect.poll(() => stored(page)).toBe(both);
  await expect(textarea(page)).toHaveValue(both);
  await expect(textarea(other)).toHaveValue(both);
});
