import { execFileSync } from "node:child_process";
import type { Page } from "@playwright/test";
import { test as base, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import { clickStop, receivedByPi, releaseStart } from "../lib/chat";
import { startServer, stopServerAndWait, type StartedServer } from "../lib/server";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// pi gets messages and commands in the order they were sent, also those sent while it
// is still starting: here it starts only when a test says so.

interface SlowPi {
  server: StartedServer;
  id: string;
  received: (id?: string) => string[];
}

const test = base.extend<{ slowPi: SlowPi }>({
  slowPi: async ({ page }, use, testInfo) => {
    const server = await startServer(`order-${testInfo.testId}`, {
      env: { STUB_PI_START: "held" },
    });
    const saved = await page.request.post(`${server.baseURL}/api/settings`, {
      data: { settings: { "pi-web:v1:cat:enabled": "false" } },
    });
    expect(saved.ok()).toBe(true);
    await collapseScratchpad(page);
    const { entries } = buildSession({ cwd: realWorkingDir() });
    const id = writeIdleSession(server.sessionsDir, uniqueSessionName(testInfo, "order"), entries);
    await use({ server, id, received: (session = id) => receivedByPi(server.sessionsDir, session) });
    await stopServerAndWait(server);
  },
});

const box = (page: Page) => page.locator("#pi-chat-message");
const rows = (page: Page) => page.locator(".pi-queue-item");

async function open(page: Page, { server, id }: SlowPi) {
  await page.goto(`${server.baseURL}/session?id=${encodeURIComponent(id)}`);
  await expect(box(page)).toBeVisible();
}

async function send(page: Page, text: string) {
  const answer = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      /\/api\/(bash|chat|chat\/queue)$/.test(new URL(response.url()).pathname),
  );
  await box(page).fill(text);
  await page.locator("#pi-chat-send").click();
  expect((await answer).ok()).toBe(true);
}

test("a command, then a message", async ({ page, slowPi }) => {
  await open(page, slowPi);
  await send(page, "!sleep 300");
  await send(page, "after it");
  releaseStart(slowPi.id);
  // The message does not wait for the end of the command.
  await expect.poll(() => slowPi.received()).toEqual(["!sleep 300", "after it"]);
});

test("a command between two messages, after send now and before the queue", async ({
  page,
  slowPi,
}) => {
  await open(page, slowPi);
  await send(page, "first");
  await send(page, "sent now");
  await rows(page).locator(".pi-queue-item-send").click();
  await expect(page.locator(".pi-queue-item:not(.pi-queue-item--steer)")).toHaveCount(0);
  await send(page, "!echo between");
  await send(page, "from the queue");
  releaseStart(slowPi.id);
  await expect
    .poll(() => slowPi.received())
    .toEqual(["first", "sent now", "!echo between", "from the queue"]);
});

/** Sends two messages in a new btw chat and returns its id. */
async function sendTwoInBtw(page: Page) {
  await page.locator("#pi-btw-button").click();
  const input = page.locator("#pi-btw-input");
  let id = "";
  for (const text of ["asked first", "asked second"]) {
    const answer = page.waitForResponse(
      (response) => new URL(response.url()).pathname === "/api/chat",
    );
    await input.fill(text);
    await input.press("Enter");
    expect((await answer).ok()).toBe(true);
    id = new URL((await answer).url()).searchParams.get("id")!;
  }
  return id;
}

test("two messages in the btw window", async ({ page, slowPi }) => {
  await open(page, slowPi);
  test.skip(await isMobileLayout(page), "the btw window is made for desktop layouts");
  const id = await sendTwoInBtw(page);
  releaseStart(id);
  await expect.poll(() => slowPi.received(id)).toEqual(["asked first", "asked second"]);
});

test("Stop in the btw window gives back what pi has not got", async ({ page, slowPi }) => {
  await open(page, slowPi);
  test.skip(await isMobileLayout(page), "the btw window is made for desktop layouts");
  const id = await sendTwoInBtw(page);
  const input = page.locator("#pi-btw-input");
  await page.locator("#pi-btw-send").click();
  await expect(input).toHaveValue(/asked first\s+asked second/);
  releaseStart(id);
  await input.fill("sent after all");
  await input.press("Enter");
  await expect.poll(() => slowPi.received(id)).toEqual(["sent after all"]);
});

test("Stop gives back what pi has not got, and pi never gets it", async ({ page, slowPi }) => {
  await open(page, slowPi);
  await send(page, "not yet");
  await send(page, "!touch ran");
  await clickStop(page);
  await expect(box(page)).toHaveValue("not yet");
  await expect(rows(page)).toHaveCount(0);
  await expect(page.locator("#pi-chat-status")).toHaveText("idle");
  releaseStart(slowPi.id);
  await send(page, "sent after all");
  await expect.poll(() => slowPi.received()).toEqual(["sent after all"]);
});

test("a pi that does not start leaves the message in the queue, once", async ({
  page,
  slowPi,
}) => {
  await open(page, slowPi);
  await send(page, "do not lose me");
  await send(page, "!echo nor run me twice");
  // Ends the pi that is starting; its command line has no session, its parent is this server.
  execFileSync("pkill", ["-KILL", "-P", String(slowPi.server.child.pid)]);
  await expect(rows(page)).toContainText("do not lose me");
  await expect(rows(page).locator(".pi-queue-item-tag")).toHaveText("Stopped");
  await expect(rows(page)).toHaveCount(1);
  releaseStart(slowPi.id);
  await send(page, "next");
  await expect.poll(() => slowPi.received()).toContain("next");
  expect(slowPi.received()).not.toContain("do not lose me");
});
