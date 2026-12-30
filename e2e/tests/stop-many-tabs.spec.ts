import type { Page, Request } from "@playwright/test";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import { clickStop } from "../lib/chat";
import { addRemote, removeTwoMachines, seedSession, signIn, startTwoMachines } from "../lib/machines";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// Over plain HTTP a browser opens at most six connections per host, and each tab keeps
// some for its event streams.

const NO_ANSWER = "No answer to Stop yet";

// Holding a request back needs it on WebKit.
test.use({ serviceWorkers: "block" });

/**
 * The session of `path` with its btw window open. Returns the streams the tab has open.
 * In a further tab the window opens by itself, as it was left, but not on touch devices.
 */
async function openTab(page: Page, path: string) {
  const streams = new Set<Request>();
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (/(^|\/)(events|api\/machines\/events)$/.test(pathname)) streams.add(request);
  });
  page.on("requestfailed", (request) => streams.delete(request));
  page.on("requestfinished", (request) => streams.delete(request));
  await collapseScratchpad(page);
  await page.goto(path);
  // Before a page has loaded, phones report the width of a desktop.
  test.skip(await isMobileLayout(page), "the btw window is made for desktop layouts");
  const opensByItself = await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("pi-btw:window") ?? "{}").open &&
      !matchMedia("(hover: none) and (pointer: coarse)").matches,
  );
  if (!opensByItself) await page.locator("#pi-btw-button").click();
  await expect(page.locator("#pi-btw-input")).toBeVisible();
  return streams;
}

/** Clicks Stop in the btw window, once the other tab has taken its connections. */
async function clickBtwStop(page: Page, otherStreams: Set<Request>) {
  await expect.poll(() => otherStreams.size).toBe(3);
  await page.bringToFront();
  // Sooner after Send it would count as the second half of a double tap.
  await page.waitForTimeout(400);
  await page.locator("#pi-btw-send").click();
}

test.describe("Stop with several tabs", () => {
  test.skip(({ browserName }) => browserName === "firefox", "Firefox lets a Stop through");

  test("a tab keeps three streams open", async ({ page, sessionsDir }, testInfo) => {
    const { entries } = buildSession({ cwd: realWorkingDir() });
    const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "streams"), entries);
    const streams = await openTab(page, `/session?id=${encodeURIComponent(id)}`);
    await page.locator("#pi-btw-input").fill("hello");
    await page.locator("#pi-btw-send").click();
    await expect(page.locator("#pi-btw-body")).toContainText("Stub reply: hello");
    await expect.poll(() => [...streams].map((stream) => stream.url())).toHaveLength(3);
  });

  for (const tabs of [2, 3]) {
    test(`says that there is no answer yet, with ${tabs} tabs`, async ({
      page,
      context,
      sessionsDir,
    }, testInfo) => {
      const { entries } = buildSession({ cwd: realWorkingDir() });
      const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "tabs"), entries);
      const path = `/session?id=${encodeURIComponent(id)}`;
      await openTab(page, path);
      await page.locator("#pi-btw-input").fill("work [[slow:60000]]");
      await page.locator("#pi-btw-send").click();
      await expect(page.locator("#pi-btw-body")).toContainText("work");
      const others: Page[] = [];
      let otherStreams = new Set<Request>();
      while (others.length < tabs - 1) {
        const other = await context.newPage();
        others.push(other);
        // With all connections in use a further page does not even load.
        if (others.length === 1) {
          otherStreams = await openTab(other, path);
          // The stub writes the message only when the response ends.
          await expect(other.locator(".pi-btw-working")).toBeVisible();
          await expect.poll(() => otherStreams.size).toBe(3);
        } else void other.goto(path).catch(() => {});
      }
      await clickBtwStop(page, otherStreams);
      await expect(page.getByText(NO_ANSWER)).toBeVisible();
      await Promise.all(others.map((other) => other.close()));
      await expect(page.getByText(NO_ANSWER)).toHaveCount(0);
      await expect(page.locator("#pi-btw-send")).not.toHaveClass(/cancel/);
    });
  }
});

test("a Stop that waited does not reach a newer response", async ({ page, sessionsDir, baseURL }, testInfo) => {
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "late-stop"), entries);
  let isFirst = true;
  const stops: string[] = [];
  await page.route("**/api/chat/cancel?**", async (route) => {
    stops.push(route.request().url());
    // The browser holds it back; it never gets to the server by itself.
    if (isFirst) await new Promise((resolve) => page.on("requestfailed", resolve));
    isFirst = false;
    await route.continue().catch(() => {});
  });
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await page.locator("#pi-chat-message").fill("first [[slow:5000]]");
  await page.locator("#pi-chat-send").click();
  await expect(page.locator("#pi-chat-status")).toHaveText("running");
  await clickStop(page);
  await expect(page.getByText(NO_ANSWER)).toBeVisible();
  await expect(page.locator("#messages")).toContainText("Stub reply: first");
  await page.request.post(`${baseURL}/api/chat?id=${encodeURIComponent(id)}`, {
    multipart: { message: "newer [[slow:1500]]" },
  });
  await expect(page.getByText(NO_ANSWER)).toHaveCount(0);
  await expect(page.locator("#messages")).toContainText("Stub reply: newer");
  expect(stops).toHaveLength(1);
});

test("Stop says so on a page of another machine too", async ({ page, context, browserName }, testInfo) => {
  test.skip(browserName === "firefox", "Firefox lets a Stop through");
  const machines = await startTwoMachines(`stop-tabs-${testInfo.testId}`);
  try {
    const machine = await addRemote(machines);
    await signIn(page, machines.hub);
    const id = seedSession(
      machines.remote.sessionsDir,
      uniqueSessionName(testInfo, "stop-tabs"),
      realWorkingDir(),
      "On the other machine",
    );
    const path = `${machines.hub.baseURL}/m/${machine}/session?id=${encodeURIComponent(id)}`;
    await openTab(page, path);
    await page.locator("#pi-btw-input").fill("work [[slow:60000]]");
    await page.locator("#pi-btw-send").click();
    await expect(page.locator("#pi-btw-body")).toContainText("work");
    const other = await context.newPage();
    const otherStreams = await openTab(other, path);
    await expect(other.locator(".pi-btw-working")).toBeVisible();
    await clickBtwStop(page, otherStreams);
    await expect(page.getByText(NO_ANSWER)).toBeVisible();
    await other.close();
    await expect(page.locator("#pi-btw-send")).not.toHaveClass(/cancel/);
  } finally {
    await removeTwoMachines(machines);
  }
});
