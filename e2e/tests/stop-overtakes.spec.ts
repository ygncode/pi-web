import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import { clickStop, receivedByPi } from "../lib/chat";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// Holding a request back needs it on WebKit.
test.use({ serviceWorkers: "block" });

/** Holds the first message on its way to the server. Returns how to let it go on. */
async function holdFirstMessage(page: Page) {
  let letGo = () => {};
  const isLetGo = new Promise<void>((resolve) => (letGo = resolve));
  let isFirst = true;
  await page.route(
    (url) => url.pathname === "/api/chat",
    async (route) => {
      if (isFirst) {
        isFirst = false;
        await isLetGo;
      }
      await route.continue();
    },
  );
  return letGo;
}

const isStopAnswer = (response: { url(): string }) =>
  new URL(response.url()).pathname === "/api/chat/cancel";

for (const stops of [1, 2]) {
  test(`a message that arrives after ${stops} Stop(s) goes back into the box`, async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { entries } = buildSession({ cwd: realWorkingDir() });
    const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "overtakes"), entries);
    const letGo = await holdFirstMessage(page);
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    const box = page.locator("#pi-chat-message");
    const status = page.locator("#pi-chat-status");
    await box.fill("stop this");
    // Until its draft is saved the message has not left, and Stop only holds it back.
    const left = page.waitForRequest((request) => new URL(request.url()).pathname === "/api/chat");
    await page.locator("#pi-chat-send").click();
    await left;
    for (let i = 0; i < stops; i++) {
      const answered = page.waitForResponse(isStopAnswer);
      await clickStop(page);
      await answered;
    }
    // Two rounds of the status poll, which finds the server idle.
    await page.waitForTimeout(3500);
    await expect(status).not.toHaveText("idle");

    letGo();
    await expect(box).toHaveValue("stop this");
    await expect(status).toHaveText("idle");

    await box.fill("a newer one");
    await page.locator("#pi-chat-send").click();
    await expect(page.locator("body")).toContainText("Stub reply: a newer one");
    expect(receivedByPi(sessionsDir, id)).toEqual(["a newer one"]);
    const file = readFileSync(join(sessionsDir, "--home-user-demo-project--", id), "utf8");
    expect(file).not.toContain("stop this");
  });
}

test("a btw message that arrives after Stop goes back into its box", async ({ page, sessionsDir }, testInfo) => {
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "overtakes-btw"), entries);
  const letGo = await holdFirstMessage(page);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  test.skip(await isMobileLayout(page), "the btw window is made for desktop layouts");
  await page.locator("#pi-btw-button").click();
  const box = page.locator("#pi-btw-input");
  const send = page.locator("#pi-btw-send");
  await box.fill("stop this");
  const left = page.waitForRequest((request) => new URL(request.url()).pathname === "/api/chat");
  await send.click();
  const btwId = new URL((await left).url()).searchParams.get("id")!;
  // Sooner after Send it would count as the second half of a double tap.
  await page.waitForTimeout(400);
  const answered = page.waitForResponse(isStopAnswer);
  await send.click();
  await answered;
  await page.waitForTimeout(3500);
  await expect(send).toHaveClass(/cancel/);

  letGo();
  await expect(box).toHaveValue("stop this");
  await expect(send).not.toHaveClass(/cancel/);

  await box.fill("a newer one");
  await send.click();
  await expect(page.locator("#pi-btw-body")).toContainText("Stub reply: a newer one");
  expect(receivedByPi(sessionsDir, btwId)).toEqual(["a newer one"]);
});

/** The server gets the message, and the page never hears of it. */
const loseAnswer = (page: Page) =>
  page.route(
    (url) => url.pathname === "/api/chat",
    async (route) => {
      await route.fetch();
    },
  );

test("a lost answer does not leave the page running", async ({ page, sessionsDir }, testInfo) => {
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "lost-answer"), entries);
  await loseAnswer(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await page.locator("#pi-chat-message").fill("hello there");
  await page.locator("#pi-chat-send").click();
  await expect(page.locator("body")).toContainText("Stub reply: hello there");
  await expect(page.locator("#pi-chat-status")).toHaveText("idle");
  expect(receivedByPi(sessionsDir, id)).toEqual(["hello there"]);
});

test("a lost answer does not leave the btw window running", async ({ page, sessionsDir }, testInfo) => {
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "lost-btw"), entries);
  await loseAnswer(page);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  test.skip(await isMobileLayout(page), "the btw window is made for desktop layouts");
  await page.locator("#pi-btw-button").click();
  await page.locator("#pi-btw-input").fill("hello there");
  await page.locator("#pi-btw-send").click();
  await expect(page.locator("#pi-btw-body")).toContainText("Stub reply: hello there");
  // An "idle" of the first 3 s after sending does not count.
  await expect(page.locator("#pi-btw-send")).not.toHaveClass(/cancel/, { timeout: 8000 });
});
