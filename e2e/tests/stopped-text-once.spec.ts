import type { Page, TestInfo } from "@playwright/test";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// Stop puts a message that pi has not used back into the box. Until its text is safe on
// this device a copy stays on the server. Whatever happens in between, the user must find
// the text once.

const TEXT = "still precious";

// Losing a request needs it on WebKit.
test.use({ serviceWorkers: "block" });

type Where = "main" | "btw";
const box = (page: Page, where: Where) =>
  page.locator(where === "btw" ? "#pi-btw-input" : "#pi-chat-message");

async function open(page: Page, path: string, where: Where) {
  await collapseScratchpad(page);
  await page.goto(path);
  await openBox(page, where);
}

async function openBox(page: Page, where: Where) {
  if (where === "main") return;
  // Before a page has loaded, phones report the width of a desktop.
  test.skip(await isMobileLayout(page), "the btw window is made for desktop layouts");
  // In a further tab the window opens by itself, but not on touch devices.
  await page.waitForTimeout(500);
  if (!(await box(page, where).isVisible())) await page.locator("#pi-btw-button").click();
  await expect(box(page, where)).toBeVisible();
}

/** A response that runs, with TEXT waiting in pi. Returns the path and the copies on the server. */
async function start(page: Page, sessionsDir: string, baseURL: string, testInfo: TestInfo, where: Where) {
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "once"), entries);
  const path = `/session?id=${encodeURIComponent(id)}`;
  await open(page, path, where);
  const work = "long work [[tools:1:held]]";
  let runs = id;
  if (where === "btw") {
    await box(page, where).fill(work);
    await page.locator("#pi-btw-send").press("Enter");
    await expect(page.locator("#pi-btw-body")).toContainText("npm run step-1");
    const answer = await page.request.get(`${baseURL}/api/btw?parent=${encodeURIComponent(id)}`);
    runs = (await answer.json()).sessionId;
  } else {
    await page.request.post(`${baseURL}/api/chat?id=${encodeURIComponent(id)}`, { multipart: { message: work } });
    await expect(page.locator("#messages")).toContainText("npm run step-1");
    await expect(page.locator("#pi-chat-cancel")).toBeVisible();
  }
  const query = `id=${encodeURIComponent(runs)}`;
  await page.request.post(`${baseURL}/api/chat?${query}`, { multipart: { message: TEXT } });
  const copies = async () =>
    (await (await page.request.get(`${baseURL}/api/chat/queue?${query}`)).json()).items.length;
  return { path, copies };
}

const stop = (page: Page, where: Where) =>
  page.locator(where === "btw" ? "#pi-btw-send" : "#pi-chat-cancel").press("Enter");

/**
 * Requests to delete a copy fail, before or after they reach the server. Returns a function
 * that waits for the first one.
 */
async function loseDeletes(page: Page, what: "request" | "answer") {
  let markLost = () => {};
  const isLost = new Promise<void>((resolve) => (markLost = resolve));
  await page.route(
    (url) => url.pathname === "/api/chat/queue",
    async (route) => {
      if (route.request().method() !== "DELETE") return route.fallback();
      if (what === "answer") await route.fetch();
      await route.abort("connectionreset");
      markLost();
    },
  );
  return () => isLost;
}

const timesIn = (text: string) => text.split(TEXT).length - 1;

async function expectOnce(page: Page, where: Where) {
  await expect(box(page, where)).toHaveValue(new RegExp(TEXT));
  // A second one would come with the queue or from the device, each within a moment.
  await page.waitForTimeout(2500);
  expect(timesIn(await box(page, where).inputValue())).toBe(1);
  await expect(page.locator(".pi-queue-item").filter({ hasText: TEXT })).toHaveCount(0);
}

for (const where of ["main", "btw"] as const) {
  for (const what of ["request", "answer"] as const) {
    test(`${where}: a reload after the ${what} to delete the copy got lost`, async ({
      page,
      sessionsDir,
      baseURL,
    }, testInfo) => {
      const { copies } = await start(page, sessionsDir, baseURL!, testInfo, where);
      const isLost = await loseDeletes(page, what);
      await stop(page, where);
      await expect(box(page, where)).toHaveValue(new RegExp(TEXT));
      await box(page, where).press("End");
      await box(page, where).pressSequentially(" and more");
      await isLost();
      // Longer than typing takes to be saved.
      await page.waitForTimeout(600);
      await page.unrouteAll();
      await page.reload();
      await openBox(page, where);
      await expectOnce(page, where);
      await expect(box(page, where)).toHaveValue(/and more/);
      await expect.poll(copies).toBe(0);
    });
  }

  test(`${where}: the window is closed before the copy is deleted`, async ({
    page,
    context,
    sessionsDir,
    baseURL,
  }, testInfo) => {
    const { path } = await start(page, sessionsDir, baseURL!, testInfo, where);
    const isLost = await loseDeletes(page, "request");
    await stop(page, where);
    await isLost();
    const next = await context.newPage();
    await page.close();
    await open(next, path, where);
    await expectOnce(next, where);
  });

  test(`${where}: without storage on the device the copy stays`, async ({ page, sessionsDir, baseURL }, testInfo) => {
    await page.addInitScript(() => {
      IDBFactory.prototype.open = () => {
        throw new DOMException("blocked", "SecurityError");
      };
    });
    const { copies } = await start(page, sessionsDir, baseURL!, testInfo, where);
    await stop(page, where);
    await expect(box(page, where)).toHaveValue(new RegExp(TEXT));
    await page.waitForTimeout(1000);
    expect(await copies()).toBe(1);
    await page.reload();
    await openBox(page, where);
    if (where === "btw") await expect(box(page, where)).toHaveValue(new RegExp(TEXT));
    else await expect(page.locator(".pi-queue-item").filter({ hasText: TEXT })).toContainText("Stopped");
  });
}

test("btw: with two tabs one of them gets the text", async ({ page, context, sessionsDir, baseURL }, testInfo) => {
  // Over plain HTTP a browser opens six connections per host, and two tabs fill them.
  await context.route(
    (url) => url.pathname === "/events" && url.searchParams.get("id") === "__all__",
    () => {},
  );
  const { path, copies } = await start(page, sessionsDir, baseURL!, testInfo, "btw");
  const other = await context.newPage();
  await open(other, path, "btw");
  await page.bringToFront();
  await stop(page, "btw");
  const values = async () =>
    Promise.all([page, other].map((tab) => box(tab, "btw").inputValue()));
  await expect.poll(async () => timesIn((await values()).join())).toBe(1);
  await page.waitForTimeout(3000);
  expect(timesIn((await values()).join())).toBe(1);
  await expect.poll(copies).toBe(0);
});
