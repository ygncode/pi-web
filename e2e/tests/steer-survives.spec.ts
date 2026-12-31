import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { test, expect, isMobileLayout } from "../lib/test";
import { pressStop, receivedByPi, releaseEnd, releaseRun } from "../lib/chat";
import { startQuietServer } from "../lib/machines";
import { launchServer, reservePort, stopServerAndWait, type StartedServer } from "../lib/server";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// A message sent during a response waits in pi until pi uses it. Until then pi-web
// has to keep a copy on disk: pi and pi-web can end at any moment.

const TEXT = "still precious";
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

// Keeping a Stop from the server needs it on WebKit.
test.use({ serviceWorkers: "block" });

let server: StartedServer;
let id: string;

test.beforeEach(async ({}, testInfo) => {
  server = await startQuietServer(`steer-survives-${testInfo.testId}`, { withFixtures: true });
  const { entries } = buildSession({ cwd: realWorkingDir() });
  id = writeIdleSession(server.sessionsDir, uniqueSessionName(testInfo, "steer"), entries);
});
const chatAnswers: string[] = [];
test.beforeEach(({ page }) => {
  chatAnswers.length = 0;
  page.on("response", async (response) => {
    if (new URL(response.url()).pathname !== "/api/chat") return;
    chatAnswers.push(`${response.status()} ${await response.text().catch(() => "no text")}`);
  });
});
test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== testInfo.expectedStatus) await printState(page).catch(console.log);
  await stopServerAndWait(server);
});

/** What the page does not show, for a failure that does not come again. */
async function printState(page: Page) {
  const get = async (path: string) =>
    (await page.request.get(`${server.baseURL}${path}?id=${encodeURIComponent(id)}`)).text();
  console.log("answers to the page's messages:", chatAnswers);
  const box = page.locator("#pi-chat-message");
  if (await box.isVisible()) console.log("box:", await box.inputValue());
  console.log("queue:", await get("/api/chat/queue"));
  console.log("worker status:", await get("/api/worker-status"));
  console.log("pi was given:", receivedByPi(server.sessionsDir, id));
  console.log("session file:\n" + fileOf(id));
}

/** The pi processes of this test's own server, and no others. */
function ownPis(): number[] {
  const processes = execFileSync("ps", ["-eo", "pid=,ppid=,args="], { encoding: "utf8" })
    .split("\n")
    .map((line) => /^\s*(\d+)\s+(\d+)\s+(.*)$/.exec(line))
    .filter((match) => match !== null)
    .map(([, pid, parent, args]) => ({ pid: Number(pid), parent: Number(parent), args }));
  const below = (pid: number): typeof processes =>
    processes.filter(({ parent }) => parent === pid).flatMap((child) => [child, ...below(child.pid)]);
  return below(server.child.pid!)
    .filter(({ args }) => args.includes("stub-pi"))
    .map(({ pid }) => pid);
}

async function startAgain() {
  server = await launchServer(server.agentDir, Number(new URL(server.baseURL).port));
}

const endings: Record<string, () => Promise<void>> = {
  "pi is killed": async () => {
    const pis = ownPis();
    expect(pis.length).toBeGreaterThan(0);
    for (const pid of pis) process.kill(pid, "SIGKILL");
  },
  // As every update does.
  "pi-web is restarted": async () => {
    await stopServerAndWait(server);
    await startAgain();
  },
  "pi-web is killed": async () => {
    const gone = new Promise((resolve) => server.child.once("exit", resolve));
    server.child.kill("SIGKILL");
    await gone;
    await startAgain();
  },
};

const chat = (page: Page, session: string, message: string, images: Buffer[] = []) => {
  const body = new FormData();
  body.set("message", message);
  for (const image of images) {
    body.append("images", new File([new Uint8Array(image)], "dot.png", { type: "image/png" }));
  }
  return page.request.post(`${server.baseURL}/api/chat?id=${encodeURIComponent(session)}`, {
    multipart: body,
  });
};
const fileOf = (session: string) =>
  readFileSync(join(server.sessionsDir, "--home-user-demo-project--", session), "utf8");
const timesInFile = (text: string) =>
  fileOf(id)
    .split("\n")
    .filter((line) => line.includes('"role":"user"') && line.includes(text)).length;
const queueOf = async (page: Page, session = id) => {
  const url = `${server.baseURL}/api/chat/queue?id=${encodeURIComponent(session)}`;
  const { items } = await (await page.request.get(url)).json();
  return items.map((item: { message: string; stopped?: boolean; imageCount?: number }) => ({
    message: item.message,
    stopped: !!item.stopped,
    images: item.imageCount ?? 0,
  }));
};

/** A response that waits in a tool call, until the test releases it. */
async function startResponse(page: Page) {
  expect((await chat(page, id, "long work [[tools:1:held]]")).status()).toBe(202);
  await expect.poll(() => fileOf(id)).toContain("npm run step-1");
}

for (const [ending, end] of Object.entries(endings)) {
  test(`a message that waits in pi comes back when ${ending}`, async ({ page }) => {
    await startResponse(page);
    await page.goto(`${server.baseURL}/session?id=${encodeURIComponent(id)}`);
    await expect(page.locator("#messages")).toContainText("long work");
    const box = page.locator("#pi-chat-message");
    await box.fill(TEXT);
    const answered = page.waitForResponse(
      (response) =>
        response.request().method() === "POST" && new URL(response.url()).pathname === "/api/chat",
    );
    await box.press("ControlOrMeta+Enter");
    expect((await answered).status()).toBe(202);
    expect(timesInFile(TEXT)).toBe(0);

    await end();

    const row = page.locator(".pi-queue-item").filter({ hasText: TEXT });
    await expect(row).toContainText("Stopped", { timeout: 15000 });
    await page.reload();
    await expect(row).toHaveCount(1);
    await expect(row).toContainText("Stopped");

    // Not sent by itself, also not behind another message.
    await box.fill("next one");
    await page.locator("#pi-chat-send").click();
    await expect(page.locator("#messages")).toContainText("Stub reply: next one");
    expect(timesInFile(TEXT)).toBe(0);
    await row.locator(".pi-queue-item-send").click();
    await expect(page.locator("#messages")).toContainText(`Stub reply: ${TEXT}`);
    expect(timesInFile(TEXT)).toBe(1);
    await expect.poll(() => queueOf(page)).toEqual([]);
  });

  test(`a message with an image, sent by a script, comes back when ${ending}`, async ({ page }) => {
    await startResponse(page);
    expect((await chat(page, id, TEXT, [PNG])).status()).toBe(202);
    // At once: what was accepted has to be on disk already.
    await end();
    await expect
      .poll(() => queueOf(page), { timeout: 15000 })
      .toEqual([{ message: TEXT, stopped: true, images: 1 }]);
    expect(timesInFile(TEXT)).toBe(0);
  });

  test(`a message that pi has used does not come back when ${ending}`, async ({ page }) => {
    await startResponse(page);
    expect((await chat(page, id, TEXT)).status()).toBe(202);
    await expect.poll(() => receivedByPi(server.sessionsDir, id)).toContain(TEXT);
    releaseRun(id);
    await expect.poll(() => timesInFile(TEXT)).toBe(1);
    await end();
    await page.goto(`${server.baseURL}/session?id=${encodeURIComponent(id)}`);
    await expect(page.locator("#messages")).toContainText(TEXT);
    // Longer than a stopped message needs to show up.
    await page.waitForTimeout(3000);
    expect(await queueOf(page)).toEqual([]);
    expect(timesInFile(TEXT)).toBe(1);
  });
}

test("a second pi-web on the same folder leaves the messages of the first alone", async ({ page }) => {
  await startResponse(page);
  expect((await chat(page, id, TEXT)).status()).toBe(202);
  const queued = await page.request.post(
    `${server.baseURL}/api/chat/queue?id=${encodeURIComponent(id)}`,
    { data: { message: "queued one" } },
  );
  expect(queued.status()).toBe(201);
  // It gets a port of its own and ends at the lock.
  await expect(launchServer(server.agentDir, await reservePort())).rejects.toThrow();
  expect(await queueOf(page)).toEqual([{ message: "queued one", stopped: false, images: 0 }]);
  expect(receivedByPi(server.sessionsDir, id)).not.toContain("queued one");
  releaseRun(id);
  await expect.poll(() => timesInFile("queued one")).toBe(1);
  expect(timesInFile(TEXT)).toBe(1);
  await expect.poll(() => queueOf(page)).toEqual([]);
});

test("a message is not offered as unsent while a pi of the ended pi-web still runs", async ({
  page,
}, testInfo) => {
  const env = { STUB_PI_OUTLIVES: "held" };
  const slow = await startQuietServer(`steer-outlives-${testInfo.testId}`, {
    withFixtures: true,
    env,
  });
  await stopServerAndWait(server);
  server = slow;
  const { entries } = buildSession({ cwd: realWorkingDir() });
  id = writeIdleSession(server.sessionsDir, uniqueSessionName(testInfo, "outlives"), entries);
  await startResponse(page);
  expect((await chat(page, id, TEXT)).status()).toBe(202);
  // The stub ends at once when it has to answer a pi-web that is gone.
  await expect
    .poll(async () => {
      const url = `${server.baseURL}/api/worker-status?id=${encodeURIComponent(id)}`;
      return (await (await page.request.get(url)).json()).steering;
    })
    .toEqual([TEXT]);
  const gone = new Promise((resolve) => server.child.once("exit", resolve));
  server.child.kill("SIGKILL");
  await gone;
  await startAgain();
  await page.goto(`${server.baseURL}/session?id=${encodeURIComponent(id)}`);
  const row = page.locator(".pi-queue-item").filter({ hasText: TEXT });
  await expect(row.locator(".pi-queue-item-warning")).toBeVisible();
  releaseEnd(id);
  await expect(row.locator(".pi-queue-item-warning")).toHaveCount(0, { timeout: 15000 });
  await expect(row).toContainText("Stopped");
  expect(timesInFile(TEXT)).toBe(0);
});

test("a reload shows a message that waits in pi, until pi uses it", async ({ page }) => {
  await startResponse(page);
  expect((await chat(page, id, TEXT)).status()).toBe(202);
  // A Stop that never reached the server changes nothing about it.
  await page.route("**/api/chat/cancel?**", (route) => route.abort());
  await page.goto(`${server.baseURL}/session?id=${encodeURIComponent(id)}`);
  const row = page.locator(".pi-queue-item").filter({ hasText: TEXT });
  await expect(row).toHaveCount(1);
  await pressStop(page);
  await page.reload();
  await expect(row).toHaveCount(1);
  await expect(row).toHaveClass(/pi-queue-item--steer/);
  releaseRun(id);
  await expect(page.locator("#messages")).toContainText(TEXT);
  await expect(row).toHaveCount(0);
  expect(timesInFile(TEXT)).toBe(1);
});

test("a message from the btw window comes back after a restart", async ({ page }) => {
  await page.goto(`${server.baseURL}/session?id=${encodeURIComponent(id)}`);
  test.skip(await isMobileLayout(page), "the btw window is made for desktop layouts");
  await page.locator("#pi-btw-button").click();
  const input = page.locator("#pi-btw-input");
  await input.fill("long work [[tools:1:held]]");
  await page.locator("#pi-btw-send").press("Enter");
  await expect(page.locator("#pi-btw-body")).toContainText("npm run step-1");
  const answer = await page.request.get(
    `${server.baseURL}/api/btw?parent=${encodeURIComponent(id)}`,
  );
  const { sessionId } = await answer.json();
  expect((await chat(page, sessionId, TEXT)).status()).toBe(202);

  await endings["pi-web is restarted"]();

  await expect
    .poll(() => queueOf(page, sessionId), { timeout: 15000 })
    .toEqual([{ message: TEXT, stopped: true, images: 0 }]);
});
