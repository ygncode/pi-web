import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { test, expect, collapseScratchpad } from "../lib/test";
import { clickStop } from "../lib/chat";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// Holding a request back needs it on WebKit.
test.use({ serviceWorkers: "block" });

/** Holds the first request to `path` before the server, or its answer. */
async function hold(page: Page, path: string, { answer = false } = {}) {
  let letGo = () => {};
  const isLetGo = new Promise<void>((resolve) => (letGo = resolve));
  await page.route(
    (url) => url.pathname === path,
    async (route) => {
      const response = answer ? await route.fetch() : undefined;
      await isLetGo;
      await (response ? route.fulfill({ response }) : route.continue());
    },
    { times: 1 },
  );
  return letGo;
}

async function stopAndWait(page: Page) {
  const answered = page.waitForResponse((response) => new URL(response.url()).pathname === "/api/chat/cancel");
  await clickStop(page);
  await answered;
}

/** Until the draft is saved nothing has left the page, and Stop only holds it back. */
async function sendAndWaitUntilItLeft(page: Page, path: string) {
  const left = page.waitForRequest((request) => new URL(request.url()).pathname === path);
  await page.locator("#pi-chat-send").click();
  await left;
}

const box = (page: Page) => page.locator("#pi-chat-message");
const status = (page: Page) => page.locator("#pi-chat-status");

async function open(page: Page, sessionsDir: string, name: string) {
  const cwd = realWorkingDir();
  const id = writeIdleSession(sessionsDir, name, buildSession({ cwd }).entries);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(status(page)).toHaveText("idle", { timeout: 20000 });
  return cwd;
}

test("a command that arrives after Stop never runs", async ({ page, sessionsDir }, testInfo) => {
  const letGo = await hold(page, "/api/bash");
  const cwd = await open(page, sessionsDir, uniqueSessionName(testInfo, "overtakes-command"));
  await box(page).fill("!touch stopped");
  await sendAndWaitUntilItLeft(page, "/api/bash");
  await stopAndWait(page);
  // Two rounds of the status poll, which finds the server idle.
  await page.waitForTimeout(3500);
  await expect(status(page)).not.toHaveText("idle");

  letGo();
  await expect(page.getByText("Stopped before it started")).toBeVisible();
  await expect(box(page)).toHaveValue("!touch stopped");
  await expect(status(page)).toHaveText("idle");

  await box(page).fill("!touch newer");
  await page.locator("#pi-chat-send").click();
  await expect.poll(() => existsSync(join(cwd, "newer"))).toBe(true);
  expect(existsSync(join(cwd, "stopped"))).toBe(false);
});

test("a command that has started is stopped, also before its answer", async ({ page, sessionsDir }, testInfo) => {
  const letGo = await hold(page, "/api/bash", { answer: true });
  const cwd = await open(page, sessionsDir, uniqueSessionName(testInfo, "started-command"));
  await box(page).fill("!touch started; sleep 4; touch finished");
  await page.locator("#pi-chat-send").click();
  await expect.poll(() => existsSync(join(cwd, "started"))).toBe(true);
  await stopAndWait(page);
  letGo();
  await expect(page.locator("#messages .user-command")).toContainText("Stopped");
  await expect(status(page)).toHaveText("idle");
  await page.waitForTimeout(4000);
  expect(existsSync(join(cwd, "finished"))).toBe(false);
});

test("a /compact that arrives after Stop does not compact", async ({ page, sessionsDir }, testInfo) => {
  const letGo = await hold(page, "/api/compact");
  await open(page, sessionsDir, uniqueSessionName(testInfo, "overtakes-compact"));
  await box(page).fill("/compact keep the plan");
  await sendAndWaitUntilItLeft(page, "/api/compact");
  await stopAndWait(page);
  const answered = page.waitForResponse((response) => new URL(response.url()).pathname === "/api/compact");
  letGo();
  expect((await answered).status()).toBe(409);
  await expect(page.locator("#compaction-toast")).toHaveText("Compaction cancelled");
  await expect(box(page)).toHaveValue("/compact keep the plan");
  await expect(status(page)).toHaveText("idle");
});

for (const { text, path } of [
  { text: "!touch ran", path: "/api/bash" },
  { text: "/compact", path: "/api/compact" },
]) {
  test(`a lost answer to ${text} does not leave the page running`, async ({ page, sessionsDir }, testInfo) => {
    // The server gets it, and the page never hears of it.
    let arrived = false;
    await page.route(
      (url) => url.pathname === path,
      async (route) => {
        await route.fetch();
        arrived = true;
      },
    );
    await open(page, sessionsDir, uniqueSessionName(testInfo, "lost-answer"));
    await box(page).fill(text);
    await page.locator("#pi-chat-send").click();
    await expect.poll(() => arrived).toBe(true);
    await expect(status(page)).toHaveText("idle", { timeout: 15000 });
  });
}
