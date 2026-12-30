import { join } from "node:path";
import type { Page, Route } from "@playwright/test";
import {
  addRemote,
  REMOTE_ID,
  removeTwoMachines,
  signIn,
  startTwoMachines,
} from "../lib/machines";
import { stopServerAndWait } from "../lib/server";
import {
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeIdleSession,
} from "../lib/sessions";
import { collapseScratchpad, expect, isMobileLayout, test } from "../lib/test";

// A note that cannot be saved or deleted must say so and keep its text.

// On WebKit the service worker hides requests from page.route().
test.use({ serviceWorkers: "block" });

const newSession = (sessionsDir: string, testInfo) =>
  writeIdleSession(
    sessionsDir,
    uniqueSessionName(testInfo, "note"),
    buildSession({ cwd: realWorkingDir() }).entries,
  );

async function addNote(page: Page, text: string) {
  await expect(page.locator("#messages")).toContainText("Initial reply.");
  await page.evaluate(() => {
    const reply = [...document.querySelectorAll("#messages p")].find((p) =>
      p.textContent!.includes("Initial reply."),
    )!;
    const range = document.createRange();
    range.selectNodeContents(reply);
    window.getSelection()!.removeAllRanges();
    window.getSelection()!.addRange(range);
    document.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
  });
  await page.locator('.annotation-popover [data-action="start-comment"]').click();
  await page.locator(".annotation-note-input").fill(text);
  await page.locator('[data-action="save-note"]').click();
}

const notes = (page: Page) => page.locator(".annotation-item");
const error = (page: Page) => page.locator(".annotation-error");
const tryAgain = (page: Page) => notes(page).getByRole("button", { name: "Try again" });

const savedNotes = async (page: Page, id: string) =>
  (await (await page.request.get(`/api/annotations?session=${encodeURIComponent(id)}`)).json())
    .annotations as { text: string }[];

/** Fails these requests until the returned function is called. */
async function failNotes(page: Page, method: string, fail: (route: Route) => Promise<void>) {
  let failing = true;
  await page.route("**/api/annotations?*", (route) =>
    failing && route.request().method() === method ? fail(route) : route.fallback(),
  );
  return () => (failing = false);
}

test("a note that was not saved says so, survives a reload and can be saved again", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const id = newSession(sessionsDir, testInfo);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  const recover = await failNotes(page, "POST", (route) => route.abort("connectionrefused"));
  await addNote(page, "Do not lose this");
  await expect(error(page)).toContainText("Note not saved: Network error");
  await expect(notes(page)).toContainText("Do not lose this");
  await expect(tryAgain(page)).toBeInViewport({ ratio: 1 });
  await expect(page.locator("#scratchpad-status"), "it is about the scratchpad").toBeHidden();

  if (process.env.E2E_SCREENSHOT_DIR) {
    const layout = testInfo.project.name.replace(/\W+/g, "-").toLowerCase();
    for (const theme of ["dark", "light"]) {
      await page.evaluate((name) => (document.documentElement.dataset.theme = name), theme);
      await page.waitForTimeout(400);
      await page.screenshot({
        path: join(process.env.E2E_SCREENSHOT_DIR, `${layout}-${theme}.png`),
      });
    }
  }

  await page.reload();
  await expect(notes(page)).toContainText("Do not lose this");
  await expect(error(page)).toContainText("This note was not saved.");
  if (await isMobileLayout(page)) await page.locator("#toggle-right-sidebar-btn").dispatchEvent("click");
  else await page.locator("#toggle-right-sidebar-btn").click();
  await page.locator("#right-tab-notes").click();
  recover();
  await tryAgain(page).click();
  await expect(error(page)).toHaveCount(0);
  await expect(notes(page)).toHaveCount(1);
  // The message goes when the new try begins, not when it has ended.
  await expect
    .poll(async () => (await savedNotes(page, id)).map(({ text }) => text))
    .toEqual(["Do not lose this"]);
});

test("the reason of a refusal is shown, and a note that cannot be deleted comes back", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const id = newSession(sessionsDir, testInfo);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  const refuse = (route: Route) =>
    route.fulfill({ status: 500, json: { error: "database is locked" } });
  const allowSave = await failNotes(page, "POST", refuse);
  await addNote(page, "refused");
  await expect(error(page)).toContainText("Note not saved: database is locked");
  allowSave();
  await tryAgain(page).click();
  await expect(error(page)).toHaveCount(0);

  const allowDelete = await failNotes(page, "DELETE", refuse);
  await notes(page).locator('[data-action="delete"]').click();
  await expect(error(page)).toContainText("Note not deleted: database is locked");
  await expect(notes(page)).toContainText("refused");
  allowDelete();
  await notes(page).locator('[data-action="delete"]').click();
  // The note leaves the list before the server has answered.
  await expect(notes(page)).toHaveCount(0);
  await expect.poll(() => savedNotes(page, id)).toEqual([]);
});

test("a note whose answer is lost is there once, also after another try", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const id = newSession(sessionsDir, testInfo);
  await collapseScratchpad(page);
  // Without the live events and the list, the page cannot see that it arrived.
  await page.route("**/events?*", (route) => route.abort());
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  const allowSave = await failNotes(page, "POST", async (route) => {
    await route.fetch();
    await route.abort("connectionreset");
  });
  const allowList = await failNotes(page, "GET", (route) => route.abort("connectionreset"));
  await addNote(page, "only once");
  await expect(error(page)).toContainText("Note not saved");
  expect(await savedNotes(page, id)).toHaveLength(1);
  allowSave();
  allowList();
  await tryAgain(page).click();
  await expect(error(page)).toHaveCount(0);
  await expect(notes(page)).toHaveCount(1);
  expect(await savedNotes(page, id)).toHaveLength(1);
});

test("a note for a machine that went offline names the machine", async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  let id = "";
  const machines = await startTwoMachines(`note-offline-${testInfo.testId}`, {
    remote: (dir) => (id = newSession(dir, testInfo)),
  });
  try {
    await addRemote(machines);
    await signIn(page, machines.hub);
    await collapseScratchpad(page);
    await page.goto(
      `${machines.hub.baseURL}/m/${REMOTE_ID}/session?id=${encodeURIComponent(id)}`,
    );
    await expect(page.locator("#messages")).toContainText("Initial reply.");
    await stopServerAndWait(machines.remote);
    await addNote(page, "for the other machine");
    await expect(error(page)).toContainText(/Note not saved: .+ is offline/);
    await expect(notes(page)).toContainText("for the other machine");
  } finally {
    removeTwoMachines(machines);
  }
});
