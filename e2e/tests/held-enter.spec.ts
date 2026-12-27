import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page, TestInfo } from "@playwright/test";
import { releaseRun } from "../lib/chat";
import { test, expect, collapseScratchpad } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// Holding Enter repeats the key. One press must do one thing: when it picks
// something and leaves focus in the composer, the repeats must not go on to
// send the draft, edit it, or send a queued message.
//
// keyboard.down("Enter") again without an up is a repeat (event.repeat).

/** Open an idle session that has measured usage, so Ctrl+L has a popover to open. */
async function openSession(page: Page, sessionsDir: string, testInfo: TestInfo, prefix: string) {
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const assistant = entries.find((e: any) => e?.message?.role === "assistant") as any;
  assistant.message.usage = { input: 63800, output: 200, cacheRead: 0, cacheWrite: 0, totalTokens: 64000 };
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, prefix), entries);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");
  await expect(page.locator("#pi-chat-status")).toHaveText("idle", { timeout: 20000 });
  await expect(page.locator("#pi-chat-context-usage")).toBeVisible();
  return id;
}

const userTexts = (sessionsDir: string, id: string) =>
  readFileSync(join(sessionsDir, "--home-user-demo-project--", id), "utf8")
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line))
    .filter((e) => e.message?.role === "user")
    .map((e) => e.message.content?.[0]?.text ?? "");

const isTouch = (page: Page) =>
  page.evaluate(() => window.matchMedia("(hover: none) and (pointer: coarse)").matches);

async function repeatEnter(page: Page) {
  for (let i = 0; i < 3; i++) await page.keyboard.down("Enter");
}

/** Release the key, then press it afresh: it sends, or on touch adds a newline. */
async function expectFreshEnterWorks(page: Page, draft: string) {
  const textarea = page.locator("#pi-chat-message");
  await page.keyboard.up("Enter");
  await expect(textarea).toHaveValue(draft);
  await page.keyboard.press("Enter");
  if (await isTouch(page)) {
    await expect(textarea).toHaveValue(`${draft}\n`);
  } else {
    await expect(textarea).toHaveValue("");
    await expect(page.locator("#messages")).toContainText(`Stub reply: ${draft.trim()}`, { timeout: 20000 });
  }
}

/** Queue messages in a paused queue, so only the panel can send them. */
async function holdInQueue(page: Page, id: string, messages: string[]) {
  const url = `/api/chat/queue?id=${encodeURIComponent(id)}`;
  expect((await page.request.patch(url, { data: { paused: true } })).ok()).toBe(true);
  for (const message of messages) {
    expect((await page.request.post(url, { data: { message } })).status()).toBe(201);
  }
  await expect(page.locator(".pi-queue-item")).toHaveCount(messages.length);
  await expect(page.locator(".pi-queue-item--focused")).toHaveCount(1);
}

/** Records every request the page makes to send, queue or take a message. */
function recordSends(page: Page) {
  const sends: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (request.method() === "POST" && /^\/api\/chat(\/queue(\/take)?)?$/.test(pathname)) sends.push(pathname);
  });
  return sends;
}

/** Queued texts on the server. */
const queuedTexts = (page: Page, id: string) =>
  page.evaluate(async (sessionId) => {
    const res = await fetch(`/api/chat/queue?id=${encodeURIComponent(sessionId)}`);
    return (await res.json()).items.map((item: any) => item.message);
  }, id);

test.describe("holding Enter (stubbed pi)", () => {
  test("after Ctrl+L compacts and leaves the draft alone", async ({ page, sessionsDir }, testInfo) => {
    const id = await openSession(page, sessionsDir, testInfo, "held-compact");
    const textarea = page.locator("#pi-chat-message");
    await textarea.fill("my draft");
    const sends = recordSends(page);
    await textarea.press("Control+l");
    await expect(page.locator("#pi-chat-compact")).toBeFocused();

    await page.keyboard.down("Enter");
    await expect(textarea).toBeFocused();
    await repeatEnter(page);
    await expect(textarea).toHaveValue("my draft");

    await expect(page.locator("#compaction-toast")).toContainText("Context compacted", { timeout: 20000 });
    await expect(page.locator("#pi-chat-status")).toHaveText("idle");
    // Still held after the compaction ended.
    await repeatEnter(page);
    await expect(textarea).toHaveValue("my draft");
    expect(sends).toEqual([]);
    expect(userTexts(sessionsDir, id)).toEqual(["Initial prompt."]);
    await expectFreshEnterWorks(page, "my draft");
  });

  test("after Ctrl+L leaves a queued message alone when the composer is empty", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const id = await openSession(page, sessionsDir, testInfo, "held-compact-queue");
    await holdInQueue(page, id, ["held for later"]);
    const textarea = page.locator("#pi-chat-message");
    const sends = recordSends(page);
    await textarea.press("Control+l");
    await expect(page.locator("#pi-chat-compact")).toBeFocused();

    await page.keyboard.down("Enter");
    await expect(textarea).toBeFocused();
    await repeatEnter(page);

    await expect(page.locator("#compaction-toast")).toContainText("Context compacted", { timeout: 20000 });
    await expect(page.locator("#pi-chat-status")).toHaveText("idle");
    await repeatEnter(page);
    expect(await queuedTexts(page, id)).toEqual(["held for later"]);
    // Asked too: a message sent during the compaction comes back to the queue.
    expect(sends).toEqual([]);
    expect(userTexts(sessionsDir, id)).toEqual(["Initial prompt."]);
  });

  test("in the model picker picks the model and leaves the draft alone", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    // The shared server's stub offers no models.
    await page.route("**/api/models*", (route) =>
      route.fulfill({ json: { models: [{ id: "picked", name: "Picked", provider: "anthropic" }] } }),
    );
    await openSession(page, sessionsDir, testInfo, "held-model");
    const textarea = page.locator("#pi-chat-message");
    await textarea.fill("my draft");
    await textarea.press("Control+i");
    await expect(page.locator("#pi-chat-model-list .model-item")).toHaveCount(1);
    await page.keyboard.press("ArrowDown");

    await page.keyboard.down("Enter");
    await expect(textarea).toBeFocused();
    await repeatEnter(page);
    await expectFreshEnterWorks(page, "my draft");
  });

  test("in the slash palette inserts the command without sending it", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    await openSession(page, sessionsDir, testInfo, "held-slash");
    const textarea = page.locator("#pi-chat-message");
    await textarea.pressSequentially("/worko");
    await expect(page.locator('.slash-item[data-insert="workon"]')).toBeVisible();

    await page.keyboard.down("Enter");
    await expect(textarea).toHaveValue("/workon ");
    await repeatEnter(page);
    await expectFreshEnterWorks(page, "/workon ");
  });

  test("on the queue panel sends one message, not the whole queue", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const id = await openSession(page, sessionsDir, testInfo, "held-queue");
    await holdInQueue(page, id, ["first", "second", "third"]);
    await page.locator("#pi-chat-message").focus();
    const sends = recordSends(page);

    await page.keyboard.down("Enter");
    await expect(page.locator(".pi-queue-item")).toHaveCount(2);
    await repeatEnter(page);
    await expect(page.locator("#messages")).toContainText("Stub reply: first", { timeout: 20000 });
    expect(await queuedTexts(page, id)).toEqual(["second", "third"]);
    expect(sends).toEqual(["/api/chat/queue/take", "/api/chat"]);

    await page.keyboard.up("Enter");
    await page.keyboard.press("Enter");
    await expect(page.locator("#messages")).toContainText("Stub reply: second", { timeout: 20000 });
    expect(await queuedTexts(page, id)).toEqual(["third"]);
  });

  test("during a response queues the draft without steering it in", async ({ page, sessionsDir }, testInfo) => {
    const id = await openSession(page, sessionsDir, testInfo, "held-running");
    test.skip(await isTouch(page), "Enter is a newline on touch devices");
    const textarea = page.locator("#pi-chat-message");
    await textarea.fill("long task [[slow:held]]");
    await textarea.press("Enter");
    await expect(page.locator("#pi-chat-status")).toHaveText("running", { timeout: 10000 });

    await textarea.fill("for afterwards");
    const sends = recordSends(page);
    await page.keyboard.down("Enter");
    await expect(page.locator(".pi-queue-item--focused")).toHaveCount(1, { timeout: 15000 });
    await repeatEnter(page);
    expect(await queuedTexts(page, id)).toEqual(["for afterwards"]);
    expect(sends).toEqual(["/api/chat/queue"]);
    await expect(page.locator(".pi-queue-item--steer")).toHaveCount(0);

    await page.keyboard.up("Enter");
    releaseRun(id);
    await expect(page.locator("#messages")).toContainText("Stub reply: for afterwards", { timeout: 20000 });
  });
});
