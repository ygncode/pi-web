import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Page, TestInfo } from "@playwright/test";
import { lowDensityInWebKit, REAL_DENSITY } from "../lib/density";
import { releaseRun } from "../lib/chat";
import { test, expect, collapseScratchpad } from "../lib/test";
import {
  appendEntry,
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeIdleSession,
} from "../lib/sessions";

test.use(lowDensityInWebKit);

// Context compaction from the web UI: the "Compact context" action in the
// context-usage popover (issue #41). It runs pi's `compact` rpc command; the
// stub pi (e2e/lib/stub-pi/pi) answers it the way real pi does: compaction
// events but no agent run, one `compaction` entry in the session file, and
// prompts rejected while it runs. "[[compact:…]]" markers in the session make
// the next compaction slow, fail, hang or crash.
//
// Everything here is per session (each test writes its own file), so the
// shared server is fine: no server-wide setting is touched.

const PROJECT_DIR = "--home-user-demo-project--";

type SessionOpts = { marker?: string; usage?: number };

/** A session with measured usage (so the context capsule shows) and an optional stub marker. */
function compactableSession({ marker = "", usage = 64000 }: SessionOpts = {}) {
  const { entries, lastId } = buildSession({ cwd: realWorkingDir() });
  const user = entries.find((e: any) => e?.message?.role === "user") as any;
  if (marker) user.message.content[0].text = `Initial prompt. ${marker}`;
  const assistant = entries.find((e: any) => e?.message?.role === "assistant") as any;
  assistant.message.usage = { input: usage - 200, output: 200, cacheRead: 0, cacheWrite: 0, totalTokens: usage };
  return { entries, lastId };
}

function sessionLines(sessionsDir: string, id: string): any[] {
  return readFileSync(join(sessionsDir, PROJECT_DIR, id), "utf8")
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line));
}

/** Let a "[[compact:held]]" compaction finish (see compactReleasePath in the stub). */
function releaseCompaction(id: string) {
  writeFileSync(join(tmpdir(), `${id}.compact-release`), "");
}

const compactionsIn = (sessionsDir: string, id: string) =>
  sessionLines(sessionsDir, id).filter((e) => e.type === "compaction");

/** Texts the model received: every user message in the file. */
const userTexts = (sessionsDir: string, id: string) =>
  sessionLines(sessionsDir, id)
    .filter((e) => e.message?.role === "user")
    .map((e) => e.message.content?.[0]?.text ?? "");

async function openSession(page: Page, id: string) {
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");
  await expect(page.locator("#pi-chat-status")).toHaveText("idle", { timeout: 20000 });
  await expect(page.locator("#pi-chat-context-usage")).toBeVisible();
}

/** Starts pi as a script does. page.request passes for a browser, but does not say which page asks. */
function loadWorker(page: Page, id: string) {
  return page.request.get(`/api/commands?id=${encodeURIComponent(id)}&load=1`, {
    headers: { "User-Agent": "e2e" },
  });
}

/**
 * Open a fresh session whose pi worker is already up (as after any earlier
 * message). Its model is then known, so the ring is measured against the
 * stub's 200k window: 64k reads 32%.
 */
async function newSession(page: Page, sessionsDir: string, testInfo: TestInfo, prefix: string, opts: SessionOpts = {}) {
  const { entries, lastId } = compactableSession(opts);
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, prefix), entries);
  const warmed = await loadWorker(page, id);
  expect((await warmed.json()).workerReady).toBe(true);
  await openSession(page, id);
  await expect(ring(page)).toHaveText("32%");
  return { id, lastId };
}

/** Send from the composer. The button, because Enter is a newline on touch devices. */
async function send(page: Page, text: string) {
  await page.locator("#pi-chat-message").fill(text);
  await page.locator("#pi-chat-send").click();
}

async function openPopover(page: Page) {
  const popover = page.locator("#pi-chat-context-popover");
  if (!(await popover.isVisible())) await page.locator("#pi-chat-context-usage").click();
  await expect(popover).toBeVisible();
  return popover;
}

async function clickCompact(page: Page) {
  await openPopover(page);
  await page.locator("#pi-chat-compact").click();
}

const status = (page: Page) => page.locator("#pi-chat-status");
const toast = (page: Page) => page.locator("#compaction-toast");
const compactLabel = (page: Page) => page.locator("#pi-chat-compact .pi-popover-compact-label");
const ring = (page: Page) => page.locator("#pi-chat-context-usage .pi-context-text");

test.describe("compact context (stubbed pi)", () => {
  test("the popover button compacts the session and the ring drops to pi's estimate", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    // No pi worker yet for this session: compacting has to start one. Until
    // then the model is unknown and the ring assumes a 128k window.
    const { entries } = compactableSession();
    const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "compact"), entries);
    await openSession(page, id);
    await expect(ring(page)).toHaveText("50%");

    const popover = await openPopover(page);
    const button = page.locator("#pi-chat-compact");
    await expect(compactLabel(page)).toHaveText("Compact context");
    await expect(button).toHaveAttribute("aria-disabled", "false");
    await button.click();

    await expect(toast(page)).toHaveText("Context compacted: 64.0k → ~16.0k tokens", { timeout: 20000 });
    await expect(page.locator(".compaction")).toContainText("Compacted from 64,000 tokens");
    await expect(status(page)).toHaveText("idle");
    await expect(compactLabel(page)).toHaveText("Compact context");

    // pi's estimate (16k of the 200k window the worker now reports), marked
    // approximate; not the 64k measured before.
    await expect(ring(page)).toHaveText("~8%");
    await expect(popover.locator(".pi-popover-used")).toHaveText("~16.0k");

    // One real compaction entry; nothing was sent to the model.
    expect(compactionsIn(sessionsDir, id)).toHaveLength(1);
    expect(userTexts(sessionsDir, id)).toEqual(["Initial prompt."]);
    await expect(page.locator("#messages")).not.toContainText("Stub reply");
  });

  test("an open second tab shows the compaction, and its button joins instead of restarting it", async ({
    page,
    browser,
    baseURL,
    sessionsDir,
  }, testInfo) => {
    const { id } = await newSession(page, sessionsDir, testInfo, "compact-tabs", {
      marker: "[[compact:held]]",
    });
    // A second browser, not a second tab of this one: each page holds three
    // event streams, and over plain HTTP/1.1 a browser allows six connections
    // per host, so two tabs of one browser leave none for requests. That
    // limit is not about compaction (it is the same without this feature).
    const otherBrowser = await browser.newContext({ baseURL });
    const other = await otherBrowser.newPage();
    await other.addInitScript(() => localStorage.setItem("pi-web:v1:cat:enabled", "false"));
    await openSession(other, id);

    await clickCompact(page);

    // Both tabs: busy, labelled, stop button, and no "pi is working" preview
    // (nothing is being written).
    for (const tab of [page, other]) {
      await expect(status(tab)).toHaveText("compacting", { timeout: 10000 });
      await expect(tab.locator("#pi-chat-cancel")).toHaveAttribute("aria-label", "Cancel compaction");
      await expect(tab.locator("#chat-preview-stream")).toHaveCount(0);
    }
    await openPopover(other);
    const otherButton = other.locator("#pi-chat-compact");
    await expect(compactLabel(other)).toHaveText("Compacting…");
    await expect(otherButton).toHaveAttribute("aria-disabled", "true");
    // Pressing it anyway must not make pi cancel the running compaction.
    await otherButton.click({ force: true });

    // A tab opened (or reloaded) mid-compaction shows it too.
    await page.reload();
    await expect(status(page)).toHaveText("compacting", { timeout: 10000 });
    await expect(page.locator("#chat-preview-stream")).toHaveCount(0);

    releaseCompaction(id);
    for (const tab of [page, other]) {
      await expect(tab.locator(".compaction")).toContainText("Compacted from 64,000 tokens", { timeout: 20000 });
      await expect(status(tab)).toHaveText("idle");
      await expect(ring(tab)).toHaveText("~8%");
    }
    // The tab that watched it end is told so; it ran once.
    await expect(toast(other)).toHaveText("Context compacted: 64.0k → ~16.0k tokens");
    expect(compactionsIn(sessionsDir, id)).toHaveLength(1);
    await otherBrowser.close();
  });

  test("a message sent while compacting is queued and delivered once, afterwards", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { id } = await newSession(page, sessionsDir, testInfo, "compact-queue", {
      marker: "[[compact:held]]",
    });
    await clickCompact(page);
    await expect(status(page)).toHaveText("compacting", { timeout: 10000 });

    await send(page, "sent while compacting");

    await expect(page.locator(".pi-queue-panel")).toContainText("sent while compacting");
    // Still compacting: pi has not been given the message.
    expect(userTexts(sessionsDir, id)).not.toContain("sent while compacting");
    expect(compactionsIn(sessionsDir, id)).toHaveLength(0);

    releaseCompaction(id);
    await expect(page.locator("#messages")).toContainText("Stub reply: sent while compacting", {
      timeout: 20000,
    });
    await expect(page.locator(".pi-queue-panel")).toHaveCount(0);
    await expect(status(page)).toHaveText("idle", { timeout: 15000 });

    // Exactly once, and after the compaction entry.
    const lines = sessionLines(sessionsDir, id);
    const sent = lines.filter((e) => e.message?.role === "user" && e.message.content?.[0]?.text === "sent while compacting");
    expect(sent).toHaveLength(1);
    expect(lines.indexOf(sent[0])).toBeGreaterThan(lines.findIndex((e) => e.type === "compaction"));
    expect(compactionsIn(sessionsDir, id)).toHaveLength(1);
  });

  test("the stop button cancels a compaction", async ({ page, sessionsDir }, testInfo) => {
    const { id } = await newSession(page, sessionsDir, testInfo, "compact-cancel", {
      marker: "[[compact:slow:30000]]",
    });
    await clickCompact(page);
    await expect(status(page)).toHaveText("compacting", { timeout: 10000 });

    await page.locator("#pi-chat-cancel").click();

    await expect(toast(page)).toHaveText("Compaction cancelled", { timeout: 15000 });
    await expect(status(page)).toHaveText("idle");
    expect(compactionsIn(sessionsDir, id)).toHaveLength(0);
    await expect(ring(page)).toHaveText("32%"); // unchanged
    await expect(page.locator("#pi-chat-compact")).toHaveAttribute("aria-disabled", "false");
  });

  test("a pi that cannot cancel a compaction says so and lets it finish", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { id } = await newSession(page, sessionsDir, testInfo, "compact-deaf", {
      marker: "[[compact:deaf]]",
    });
    await clickCompact(page);
    await expect(status(page)).toHaveText("compacting", { timeout: 10000 });

    await page.locator("#pi-chat-cancel").click();

    await expect(page.locator("#app-toast")).toContainText("cannot cancel a compaction");
    // Not pretending: still compacting, stop button still there.
    await expect(status(page)).toHaveText("compacting");
    await expect(page.locator("#pi-chat-cancel")).toBeVisible();
    expect(compactionsIn(sessionsDir, id)).toHaveLength(0);

    releaseCompaction(id);
    await expect(page.locator(".compaction")).toBeVisible({ timeout: 20000 });
    await expect(status(page)).toHaveText("idle");
    expect(compactionsIn(sessionsDir, id)).toHaveLength(1);
  });

  test("failures are reported and leave the session usable", async ({ page, sessionsDir }, testInfo) => {
    const { id, lastId } = await newSession(page, sessionsDir, testInfo, "compact-fail", {
      marker: "[[compact:fail:529 overloaded]]",
    });

    await clickCompact(page);
    await expect(toast(page)).toHaveText("Compaction failed: 529 overloaded", { timeout: 15000 });
    await expect(status(page)).toHaveText("idle");
    await expect(ring(page)).toHaveText("32%");
    expect(compactionsIn(sessionsDir, id)).toHaveLength(0);

    // The newest marker wins: now pi says there is nothing to compact.
    appendEntry(sessionsDir, id, {
      type: "custom_message",
      id: "marker-nothing",
      parentId: lastId,
      timestamp: new Date().toISOString(),
      customType: "e2e",
      content: "[[compact:nothing]]",
      display: false,
    });
    await clickCompact(page);
    await expect(toast(page)).toHaveText("Nothing to compact yet: this session is too small", { timeout: 15000 });

    // Same worker, still healthy: a message goes through.
    await send(page, "still usable");
    await expect(page.locator("#messages")).toContainText("Stub reply: still usable", { timeout: 20000 });
  });

  test("compacting twice in a row reports that there is nothing new", async ({ page, sessionsDir }, testInfo) => {
    const { id } = await newSession(page, sessionsDir, testInfo, "compact-twice");
    await clickCompact(page);
    await expect(page.locator(".compaction")).toBeVisible({ timeout: 20000 });
    await expect(status(page)).toHaveText("idle");

    await clickCompact(page);
    await expect(toast(page)).toHaveText("Already compacted: nothing new since the last compaction", {
      timeout: 15000,
    });
    expect(compactionsIn(sessionsDir, id)).toHaveLength(1);
    await expect(ring(page)).toHaveText("~8%");
  });

  test("pi dying mid-compaction does not leave the session stuck", async ({ page, sessionsDir }, testInfo) => {
    await newSession(page, sessionsDir, testInfo, "compact-crash", { marker: "[[compact:crash]]" });

    await clickCompact(page);
    await expect(toast(page)).toContainText("Compaction failed:", { timeout: 15000 });
    await expect(page.locator("#pi-chat-cancel")).toBeHidden();
    await expect(page.locator("#pi-chat-compact")).toHaveAttribute("aria-disabled", "false");

    // A fresh worker picks the session up; pi-web was not restarted.
    await send(page, "after the crash");
    await expect(page.locator("#messages")).toContainText("Stub reply: after the crash", { timeout: 20000 });
  });

  test("a pi that stops answering can be stopped, and the session works again", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { id, lastId } = await newSession(page, sessionsDir, testInfo, "compact-hang", {
      marker: "[[compact:hang]]",
    });
    await clickCompact(page);
    await expect(status(page)).toHaveText("compacting", { timeout: 10000 });

    // pi answers neither the compaction nor the abort; pi-web gives it five
    // seconds, then stops the process.
    await page.locator("#pi-chat-cancel").click();
    await expect(toast(page)).toHaveText("Compaction cancelled", { timeout: 20000 });
    await expect(status(page)).toHaveText("idle");

    appendEntry(sessionsDir, id, {
      type: "custom_message",
      id: "marker-ok",
      parentId: lastId,
      timestamp: new Date().toISOString(),
      customType: "e2e",
      content: "[[compact:slow:100]]",
      display: false,
    });
    await clickCompact(page);
    await expect(page.locator(".compaction")).toBeVisible({ timeout: 20000 });
    expect(compactionsIn(sessionsDir, id)).toHaveLength(1);
  });

  test("closing the tab mid-compaction does not stop it or strand the session", async ({
    page,
    context,
    sessionsDir,
  }, testInfo) => {
    const { id } = await newSession(page, sessionsDir, testInfo, "compact-close", {
      marker: "[[compact:held]]",
    });
    await clickCompact(page);
    await expect(status(page)).toHaveText("compacting", { timeout: 10000 });
    await page.close();
    // Nobody is watching, and it is still going: it belongs to the server.
    const stillCompacting = await context.request.get(`/api/worker-status?id=${encodeURIComponent(id)}`);
    expect((await stillCompacting.json()).compaction?.state).toBe("running");
    releaseCompaction(id);

    await expect.poll(() => compactionsIn(sessionsDir, id).length, { timeout: 20000 }).toBe(1);

    const later = await context.newPage();
    await openSession(later, id);
    await expect(later.locator(".compaction")).toContainText("Compacted from 64,000 tokens");
    // The worker still remembers pi's estimate for this compaction.
    await expect(ring(later)).toHaveText("~8%");
    // It ended before this tab existed: no toast about it.
    await expect(toast(later)).toHaveCount(0);

    await send(later, "after reopening");
    await expect(later.locator("#messages")).toContainText("Stub reply: after reopening", { timeout: 20000 });
  });

  test("compaction is refused, with the reason, while a response is running", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { id } = await newSession(page, sessionsDir, testInfo, "compact-busy");
    await send(page, "long task [[slow:30000]]");
    await expect(status(page)).toHaveText("running", { timeout: 10000 });

    await openPopover(page);
    const button = page.locator("#pi-chat-compact");
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await expect(page.locator("#pi-chat-compact-hint")).toHaveText(
      "Wait for the current response to finish, then compact.",
    );
    await button.click({ force: true });

    // A stale tab (or a script) gets the same answer from the server.
    const refused = await page.request.post(`/api/compact?id=${encodeURIComponent(id)}`);
    expect(refused.status()).toBe(409);
    expect((await refused.json()).reason).toBe("running");

    // Still the same response: nothing aborted it. Stop it ourselves.
    await expect(status(page)).toHaveText("running");
    expect(compactionsIn(sessionsDir, id)).toHaveLength(0);
    await page.locator("#pi-chat-context-popover .pi-popover-close").click();
    await page.locator("#pi-chat-cancel").click();

    await expect(status(page)).toHaveText("idle", { timeout: 15000 });
    await openPopover(page);
    await expect(button).toHaveAttribute("aria-disabled", "false");
    await expect(page.locator("#pi-chat-compact-hint")).toHaveCount(0);
  });

  test("a tail-loaded long session gets the compaction through an incremental update", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    // Over the e2e large-session threshold (100): the page loads the last 50
    // entries plus an outline of stubs, and stubs carry no compaction summary.
    const { entries, lastId } = compactableSession({ usage: 2000 });
    let parentId = lastId;
    for (let i = 0; i < 70; i++) {
      for (const role of ["user", "assistant"]) {
        const entryId = `long-${i}-${role}`;
        const message: any = { role, content: [{ type: "text", text: `Turn ${i} ${role}` }], timestamp: Date.now() };
        if (role === "assistant") message.usage = { input: 100, output: 20, totalTokens: 90000 + i };
        entries.push({ type: "message", id: entryId, parentId, timestamp: new Date().toISOString(), message } as any);
        parentId = entryId;
      }
    }
    const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "compact-long"), entries);

    const sessionRequests: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.pathname === "/api/session") sessionRequests.push(url.search);
    });
    await loadWorker(page, id);
    await openSession(page, id);
    await expect(page.locator("#load-earlier-banner")).toBeVisible();
    await expect(ring(page)).toHaveText("45%"); // 90069 of the 200k window
    sessionRequests.length = 0;

    await clickCompact(page);

    const compaction = page.locator(".compaction");
    await expect(compaction).toContainText("Compacted from 90,069 tokens", { timeout: 20000 });
    await expect(status(page)).toHaveText("idle");
    await expect(ring(page)).toHaveText("~11%"); // 22518 of the 200k window
    // The summary came with the entry (not an outline stub). The popover is
    // still open and, on a phone, lies over the messages: close it first.
    await page.locator("#pi-chat-context-popover .pi-popover-close").click();
    await compaction.click();
    await expect(compaction.locator(".compaction-content")).toContainText("Stub summary of");

    // Only what was appended was fetched: never the whole session again.
    const full = sessionRequests.filter((search) => !/[?&](since|count)=/.test(search));
    expect(full, `requests: ${sessionRequests.join(" ")}`).toEqual([]);
    expect(sessionRequests.some((search) => /[?&]since=\d+/.test(search))).toBe(true);

    // And a fresh load of the tail agrees.
    await page.reload();
    await expect(page.locator(".compaction")).toContainText("Compacted from 90,069 tokens");
    await expect(ring(page)).toHaveText("~11%");
  });

  test("typing /compact with instructions compacts; the text never reaches the model", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { id } = await newSession(page, sessionsDir, testInfo, "compact-typed");

    // The palette offers it; choosing it leaves room for instructions.
    const textarea = page.locator("#pi-chat-message");
    await textarea.fill("/comp");
    await page.locator('.slash-item[data-insert="compact"]').click();
    await expect(textarea).toHaveValue("/compact ");
    await textarea.pressSequentially("keep the migration plan");
    await page.locator("#pi-chat-send").click();

    await expect(toast(page)).toHaveText("Context compacted: 64.0k → ~16.0k tokens", { timeout: 20000 });
    await expect(textarea).toHaveValue("");
    const [compaction] = compactionsIn(sessionsDir, id);
    expect(compaction.summary).toContain("Instructions: keep the migration plan");

    // Not as a message: no user turn, no reply to one, no pending bubble.
    expect(userTexts(sessionsDir, id)).toEqual(["Initial prompt."]);
    await expect(page.locator("#messages")).not.toContainText("Stub reply");
    await expect(page.locator("#messages")).not.toContainText("/compact");
  });

  test("/compact queued behind a response compacts when its turn comes", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { id } = await newSession(page, sessionsDir, testInfo, "compact-queued");
    await send(page, "long task [[slow:held]]");
    await expect(status(page)).toHaveText("running", { timeout: 10000 });

    await send(page, "/compact keep the long task");
    await expect(page.locator(".pi-queue-panel")).toContainText("/compact keep the long task");
    expect(compactionsIn(sessionsDir, id)).toHaveLength(0);

    releaseRun(id);
    await expect(page.locator(".compaction")).toBeVisible({ timeout: 30000 });
    await expect(page.locator(".pi-queue-panel")).toHaveCount(0);
    await expect(status(page)).toHaveText("idle", { timeout: 15000 });

    const lines = sessionLines(sessionsDir, id);
    const compactionAt = lines.findIndex((e) => e.type === "compaction");
    const replyAt = lines.findIndex((e) => e.message?.content?.[0]?.text === "Stub reply: long task");
    expect(replyAt).toBeGreaterThan(-1);
    expect(compactionAt).toBeGreaterThan(replyAt);
    expect(lines[compactionAt].summary).toContain("Instructions: keep the long task");
    expect(userTexts(sessionsDir, id)).toEqual(["Initial prompt.", "long task"]);
  });

  test("the API never lets /compact through to the model", async ({ page, sessionsDir }, testInfo) => {
    const { entries } = compactableSession();
    const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "compact-api"), entries);
    const url = (path: string) => `${path}?id=${encodeURIComponent(id)}`;
    const workerStatus = async () => (await page.request.get(url("/api/worker-status"))).json();

    // A script posting "/compact" as a chat message: it compacts.
    const chat = await page.request.post(url("/api/chat"), { multipart: { message: "/compact via the api" } });
    expect(chat.status()).toBe(202);
    expect((await chat.json()).status).toBe("compacting");
    await expect.poll(() => compactionsIn(sessionsDir, id).length, { timeout: 20000 }).toBe(1);
    expect(compactionsIn(sessionsDir, id)[0].summary).toContain("Instructions: via the api");

    // Queued straight after: pi says "Already compacted"; still not a prompt.
    await expect.poll(async () => (await workerStatus()).state, { timeout: 15000 }).toBe("idle");
    const queued = await page.request.post(url("/api/chat/queue"), { data: { message: "/compact" } });
    expect(queued.status()).toBe(201);
    await expect.poll(async () => (await workerStatus()).compaction?.kind, { timeout: 20000 }).toBe("already_compacted");
    await expect
      .poll(async () => (await (await page.request.get(url("/api/chat/queue"))).json()).items.length)
      .toBe(0);

    expect(userTexts(sessionsDir, id)).toEqual(["Initial prompt."]);
    expect(JSON.stringify(sessionLines(sessionsDir, id))).not.toContain("Stub reply");
  });

  test("a compaction pi starts by itself during a response is shown, and the ring follows", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { id } = await newSession(page, sessionsDir, testInfo, "compact-auto");
    await send(page, "big task [[autocompact]]");

    // pi compacts mid-response: labelled, but still an ordinary run with its
    // working preview and a stop button that stops the response.
    await expect(status(page)).toHaveText("compacting", { timeout: 10000 });
    await expect(status(page)).toHaveClass(/running/);
    await expect(status(page)).not.toHaveClass(/compacting/);
    await expect(page.locator("#chat-preview-stream")).toBeVisible();
    await expect(page.locator("#pi-chat-cancel")).toHaveAttribute("aria-label", "Cancel running response");
    // Not the moment for a manual one.
    await openPopover(page);
    await expect(page.locator("#pi-chat-compact")).toHaveAttribute("aria-disabled", "true");
    await expect(compactLabel(page)).toHaveText("Compact context");

    // The compaction ends while the response goes on.
    releaseCompaction(id);
    await expect(toast(page)).toHaveText("pi compacted the context automatically: 64.0k → ~16.0k tokens", {
      timeout: 15000,
    });
    await expect(status(page)).toHaveText("running");
    await expect(page.locator(".compaction")).toContainText("Compacted from 64,000 tokens");
    await expect(ring(page)).toHaveText("~8%");

    releaseRun(id);
    await expect(page.locator("#messages")).toContainText("Stub reply: big task", { timeout: 20000 });
    await expect(status(page)).toHaveText("idle", { timeout: 15000 });
    await expect(page.locator("#pi-chat-compact")).toHaveAttribute("aria-disabled", "false");
    expect(compactionsIn(sessionsDir, id)).toHaveLength(1);
  });

  test("Ctrl+L opens the popover on Compact; Enter confirms, Escape backs out", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { id } = await newSession(page, sessionsDir, testInfo, "compact-key");
    test.skip(
      await page.evaluate(() => window.matchMedia("(hover: none) and (pointer: coarse)").matches),
      "keyboard shortcut: not on touch devices",
    );
    const textarea = page.locator("#pi-chat-message");
    const popover = page.locator("#pi-chat-context-popover");
    const button = page.locator("#pi-chat-compact");
    const modelPopup = page.locator("#pi-chat-model-popup");
    await textarea.fill("my draft");

    // Ctrl, on every platform: ⌘L stays the browser's address bar on macOS.
    await textarea.press("Control+l");
    await expect(popover).toBeVisible();
    await expect(button).toBeFocused();
    await expect(button.locator("kbd")).toHaveText("Ctrl+L");
    // It does not compact by itself, does not open the model selector (its
    // old meaning), and the page is still the page (the browser did not take
    // the keys for its address bar).
    await expect(status(page)).toHaveText("idle");
    await expect(modelPopup).toBeHidden();
    expect(compactionsIn(sessionsDir, id)).toHaveLength(0);

    await page.keyboard.press("Escape");
    await expect(popover).toBeHidden();
    await expect(textarea).toBeFocused();
    expect(compactionsIn(sessionsDir, id)).toHaveLength(0);

    await textarea.press("Control+l");
    await expect(button).toBeFocused();
    await page.keyboard.press("Enter");

    await expect(toast(page)).toHaveText("Context compacted: 64.0k → ~16.0k tokens", { timeout: 20000 });
    await expect(popover).toBeHidden();
    await expect(textarea).toBeFocused();
    await expect(textarea).toHaveValue("my draft");
    expect(compactionsIn(sessionsDir, id)).toHaveLength(1);
    expect(userTexts(sessionsDir, id)).toEqual(["Initial prompt."]);

    // The model selector keeps Ctrl+I.
    await textarea.press("Control+i");
    await expect(modelPopup).toBeVisible();
  });

  test("with a message held in a paused queue, Ctrl+L then Enter compacts and leaves the message alone", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { id } = await newSession(page, sessionsDir, testInfo, "compact-held");
    test.skip(
      await page.evaluate(() => window.matchMedia("(hover: none) and (pointer: coarse)").matches),
      "keyboard shortcut: not on touch devices",
    );
    const url = `/api/chat/queue?id=${encodeURIComponent(id)}`;
    // Paused first, so the drainer never sends it: a held message.
    expect((await page.request.patch(url, { data: { paused: true } })).ok()).toBe(true);
    expect((await page.request.post(url, { data: { message: "held for later" } })).status()).toBe(201);
    await expect(page.locator(".pi-queue-item")).toHaveCount(1);
    // The panel selects its first row by itself and takes Enter page-wide.
    await expect(page.locator(".pi-queue-item--focused")).toHaveCount(1);

    const textarea = page.locator("#pi-chat-message");
    const popover = page.locator("#pi-chat-context-popover");
    await textarea.fill("my draft");

    // Escape belongs to the popover while focus is in it.
    await textarea.press("Control+l");
    await expect(page.locator("#pi-chat-compact")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(popover).toBeHidden();
    await expect(textarea).toBeFocused();
    await expect(page.locator(".pi-queue-item--focused")).toHaveCount(1);

    await textarea.press("Control+l");
    await expect(page.locator("#pi-chat-compact")).toBeFocused();
    await page.keyboard.press("Enter");

    await expect(toast(page)).toHaveText("Context compacted: 64.0k → ~16.0k tokens", { timeout: 20000 });
    expect(compactionsIn(sessionsDir, id)).toHaveLength(1);
    // The held message is still held: not sent, not removed.
    expect(userTexts(sessionsDir, id)).toEqual(["Initial prompt."]);
    await expect(page.locator(".pi-queue-item")).toHaveCount(1);
    await expect(page.locator(".pi-queue-item-text")).toHaveText("held for later");
    await expect(page.locator("#messages")).not.toContainText("Stub reply");

    // The panel's own keys still work from the empty textarea.
    await textarea.fill("");
    await textarea.press("Enter");
    await expect(page.locator("#messages")).toContainText("Stub reply: held for later", { timeout: 20000 });
  });

  test("send now on a queued /compact during a response keeps it in the queue", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { id } = await newSession(page, sessionsDir, testInfo, "compact-sendnow");
    await send(page, "long task [[slow:30000]]");
    await expect(status(page)).toHaveText("running", { timeout: 10000 });
    await send(page, "/compact keep the long task");
    const row = page.locator(".pi-queue-item");
    await expect(row).toHaveCount(1);

    await row.locator(".pi-queue-item-send").click();

    await expect(page.locator("#app-toast")).toHaveText("Wait for the current response to finish, then compact.");
    // Still there, on the server too, with its instructions.
    await expect(row.locator(".pi-queue-item-text")).toHaveText("/compact keep the long task");
    const queue = await (await page.request.get(`/api/chat/queue?id=${encodeURIComponent(id)}`)).json();
    expect(queue.items.map((item: any) => item.message)).toEqual(["/compact keep the long task"]);
    expect(compactionsIn(sessionsDir, id)).toHaveLength(0);

    // When the response ends it compacts, with those instructions.
    await page.locator("#pi-chat-cancel").click();
    await expect(page.locator(".compaction")).toBeVisible({ timeout: 30000 });
    expect(compactionsIn(sessionsDir, id)[0].summary).toContain("Instructions: keep the long task");
    await expect(row).toHaveCount(0);
    // Never as text to the model.
    expect(userTexts(sessionsDir, id).some((text) => text.includes("/compact"))).toBe(false);
  });

  test("/compact with selected text attached is refused, not sent to the model", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { id } = await newSession(page, sessionsDir, testInfo, "compact-attach");
    await page.evaluate(() =>
      window.dispatchEvent(
        new CustomEvent("pi-chat-attach-text", { detail: { original: "some quoted code", note: "" } }),
      ),
    );
    await expect(page.locator("#pi-chat-attachments")).not.toBeEmpty();
    const textarea = page.locator("#pi-chat-message");
    await textarea.fill("/compact keep the API notes");
    await page.locator("#pi-chat-send").click();

    await expect(page.locator("#app-toast")).toContainText("/compact cannot carry selected text");
    await expect(textarea).toHaveValue("/compact keep the API notes");
    await expect(page.locator("#pi-chat-attachments")).not.toBeEmpty();
    await expect(status(page)).toHaveText("idle");
    expect(userTexts(sessionsDir, id)).toEqual(["Initial prompt."]);
    expect(compactionsIn(sessionsDir, id)).toHaveLength(0);
    await expect(page.locator("#messages")).not.toContainText("Stub reply");
  });

  test("the popover and its button fit and work at this viewport", { tag: REAL_DENSITY }, async ({ page, sessionsDir }, testInfo) => {
    await newSession(page, sessionsDir, testInfo, "compact-fit");
    const popover = await openPopover(page);
    const button = page.locator("#pi-chat-compact");
    await expect(button).toBeVisible();
    // The popover scales in; measure it at rest.
    await popover.evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished)));

    const viewport = page.viewportSize()!;
    for (const locator of [popover, button]) {
      const box = (await locator.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
      expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    }
    // Nothing covers it: a real pointer/tap at its centre reaches the button.
    const box = (await button.boundingBox())!;
    const hit = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x, y)?.closest("#pi-chat-compact") !== null,
      [box.x + box.width / 2, box.y + box.height / 2],
    );
    expect(hit).toBe(true);

    const touch = await page.evaluate(() => window.matchMedia("(hover: none) and (pointer: coarse)").matches);
    if (touch) {
      expect(box.height).toBeGreaterThanOrEqual(44);
      await button.tap();
    } else {
      await button.click();
    }
    await expect(page.locator(".compaction")).toBeVisible({ timeout: 20000 });

    // Keyboard: the capsule is a button, Escape closes and returns focus.
    if (!touch) {
      const capsule = page.locator("#pi-chat-context-usage");
      await page.keyboard.press("Escape");
      await expect(popover).toBeHidden();
      await capsule.focus();
      await page.keyboard.press("Enter");
      await expect(popover).toBeVisible();
      await expect(capsule).toHaveAttribute("aria-expanded", "true");
      await page.keyboard.press("Escape");
      await expect(popover).toBeHidden();
      await expect(capsule).toBeFocused();
    }
  });
});
