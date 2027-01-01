import { pressStop } from "../lib/chat";
import { hold } from "../lib/hold";
import type { Page, Request, TestInfo } from "@playwright/test";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// Stop puts a message that pi has not used back into the box. Until its text is safe on
// this device a copy stays on the server. Whatever happens in between, the user must find
// the text once.

const TEXT = "still precious";
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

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

const pathOf = (request: Request) => new URL(request.url()).pathname;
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

test("btw: the tab that stopped gets its answer after another tab took the text", async ({ page, context, sessionsDir, baseURL }, testInfo) => {
  await context.route(
    (url) => url.pathname === "/events" && url.searchParams.get("id") === "__all__",
    () => {},
  );
  const { path, copies } = await start(page, sessionsDir, baseURL!, testInfo, "btw");
  const other = await context.newPage();
  await open(other, path, "btw");
  const answer = await hold(page, (request) => pathOf(request) === "/api/chat/cancel", "reply");
  // This tab hears of it from the answer only.
  await hold(page, (request) => pathOf(request) === "/api/chat/queue", "request");
  await stop(page, "btw");
  await expect(box(other, "btw")).toHaveValue(new RegExp(TEXT));
  await expect.poll(copies).toBe(0);
  // The other tab has heard that the copy is gone.
  await page.waitForTimeout(1000);
  await answer.release();
  await page.waitForTimeout(2000);
  expect(timesIn(await box(page, "btw").inputValue())).toBe(0);
  expect(timesIn(await box(other, "btw").inputValue())).toBe(1);
});

test("main: an image that does not fit on the device stays on the server", async ({
  page,
  sessionsDir,
  baseURL,
}, testInfo) => {
  await page.addInitScript(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (this: IDBObjectStore, ...args: [unknown, IDBValidKey]) {
      if (this.name === "images") {
        this.transaction.abort();
        throw new DOMException("full", "QuotaExceededError");
      }
      return put.apply(this, args);
    };
  });
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "full"), entries);
  const query = `id=${encodeURIComponent(id)}`;
  await page.request.post(`${baseURL}/api/chat?${query}`, {
    multipart: { message: "long work [[tools:1:held]]" },
  });
  await open(page, `/session?${query}`, "main");
  await expect(page.locator("#messages")).toContainText("npm run step-1");
  const images = { name: "dot.png", mimeType: "image/png", buffer: PNG };
  await page.request.post(`${baseURL}/api/chat?${query}`, { multipart: { message: TEXT, images } });
  // Keeps the store busy for 2 s, so that the user types while the save that fails waits.
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve) => {
      const request = indexedDB.open("pi-web-drafts");
      request.onsuccess = () => resolve(request.result);
    });
    const store = db.transaction(["drafts", "images"], "readwrite").objectStore("drafts");
    const until = performance.now() + 2000;
    const goOn = () => {
      store.count().onsuccess = () => (performance.now() < until ? goOn() : db.close());
    };
    goOn();
  });
  await pressStop(page);
  await expect(box(page, "main")).toHaveValue(new RegExp(TEXT));
  await box(page, "main").press("End");
  await box(page, "main").pressSequentially(" and more");
  await page.waitForTimeout(4000);
  await page.reload();
  const row = page.locator(".pi-queue-item").filter({ hasText: TEXT });
  await expect(row).toContainText("Stopped");
  await page.waitForTimeout(2000);
  const { items } = await (await page.request.get(`${baseURL}/api/chat/queue?${query}`)).json();
  expect(items).toMatchObject([{ message: TEXT, stopped: true, imageCount: 1 }]);
});
