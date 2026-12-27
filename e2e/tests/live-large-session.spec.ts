import { utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { releaseRun } from "../lib/chat";
import { test, expect, collapseScratchpad } from "../lib/test";
import { appendEntry, assistantTextEntry, realWorkingDir, uniqueSessionName } from "../lib/sessions";

// Live updates on long sessions (reported on 234- and 251-entry sessions, which
// load tail-first). Two separate bugs:
//  1. The working cat vanished for the rest of a run once its first text block
//     finished: the reload that brought in the canonical entry removed the
//     finished preview and nothing put the cat back while tools kept running.
//  2. Reloads ran concurrently. A long session's full reload is slow, so an
//     older response could land after a newer one and roll the model back; the
//     run's final entries then stayed missing until a page refresh.
// The e2e server lowers the large-session threshold to 100 entries with a
// 50-entry tail (lib/server.ts), so 120 messages + the header cross it.
const MESSAGE_COUNT = 120;

function writeLargeSession(sessionsDir: string, name: string, cwd: string) {
  const base = Date.now() - MESSAGE_COUNT * 1000;
  const ts = (i: number) => new Date(base + i * 1000).toISOString();
  const suffix = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const entries: unknown[] = [
    { type: "session", version: 3, id: `019e0000-0000-7000-8000-${suffix}`, timestamp: ts(0), cwd },
  ];
  let parentId: string | null = null;
  for (let i = 0; i < MESSAGE_COUNT; i += 1) {
    const id = `ll-${suffix}-${i}`;
    const role = i % 2 === 0 ? "user" : "assistant";
    entries.push({
      type: "message",
      id,
      parentId,
      timestamp: ts(i + 1),
      message: {
        role,
        content: [{ type: "text", text: `message body ${i}` }],
        timestamp: base + (i + 1) * 1000,
      },
    });
    parentId = id;
  }
  // Same subdir writeSession() uses: the watcher already watches it.
  const file = join(sessionsDir, "--home-user-demo-project--", name);
  writeFileSync(file, entries.map((e) => JSON.stringify(e)).join("\n") + "\n");
  // Idle from the start: a file just written counts as running, and the page
  // reloads when that ends, which the race test would take for its own reload.
  const minuteAgo = new Date(Date.now() - 60_000);
  utimesSync(file, minuteAgo, minuteAgo);
  return { id: name, lastId: parentId as string };
}

test.describe("live updates on a large (tail-first) session", () => {
  // pi-web registers a PWA service worker. In WebKit, requests from a page it
  // controls skip page.route, so the race test below could never hold a reload.
  test.use({ serviceWorkers: "block" });

  test("the working cat stays up between the steps of a run", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { id } = writeLargeSession(
      sessionsDir,
      uniqueSessionName(testInfo, "live-large-cat"),
      realWorkingDir(),
    );
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    await expect(page.locator("#messages")).toContainText(`message body ${MESSAGE_COUNT - 1}`);
    await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");

    // The stub runs 3 steps, each released below; a step streams a finished text
    // block and writes an assistant entry + tool result, like a real agent loop.
    await page.locator("#pi-chat-message").fill("Investigate [[steps:3:held]]");
    await page.locator("#pi-chat-send").click();

    const messages = page.locator("#messages-list");
    const preview = page.locator("#chat-preview-stream");
    await expect(messages).toContainText("Step 1: Investigate", { timeout: 15000 });
    await expect(page.locator("#pi-chat-status")).toHaveText("running");
    await expect(preview).toBeVisible();
    await expect(preview).toHaveClass(/chat-preview-waiting/);
    for (const step of [2, 3]) {
      releaseRun(id);
      await expect(messages).toContainText(`Step ${step}: Investigate`, { timeout: 15000 });
      await expect(preview).toBeVisible();
      await expect(preview).toHaveClass(/chat-preview-waiting/);
    }

    releaseRun(id);
    await expect(messages).toContainText("Stub reply: Investigate", { timeout: 15000 });
    await expect(page.locator("#pi-chat-status")).toHaveText("idle", { timeout: 15000 });
    await expect(preview).toHaveCount(0);
  });

  test("a slow, older reload cannot hide entries that arrived after it", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const name = uniqueSessionName(testInfo, "live-large-race");
    const { id, lastId } = writeLargeSession(sessionsDir, name, realWorkingDir());
    await collapseScratchpad(page);
    // Counts, inside the page, the "reload" events it was sent, the reloads it
    // started for them and the ones it has applied.
    await page.addInitScript(() => {
      const seen = { events: 0, started: 0, applied: 0 };
      (window as unknown as { __reloads: typeof seen }).__reloads = seen;
      const RealEventSource = window.EventSource;
      window.EventSource = class extends RealEventSource {
        constructor(url: string | URL, init?: EventSourceInit) {
          super(url, init);
          if (String(url).includes("__all__")) return;
          this.addEventListener("message", (event) => {
            if (event.data === "reload") seen.events += 1;
          });
        }
      };
      const realFetch = window.fetch;
      window.fetch = (input, init) => {
        const url = new URL(input instanceof Request ? input.url : input, location.href);
        if (url.pathname === "/api/session" && !url.searchParams.has("from")) seen.started += 1;
        return realFetch.call(window, input, init);
      };
      window.addEventListener("pi-session-reload", () => (seen.applied += 1));
    });
    const pageReloads = () =>
      page.evaluate(
        () =>
          (window as unknown as { __reloads: { events: number; started: number; applied: number } })
            .__reloads,
      );
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    await expect(page.locator("#messages")).toContainText(`message body ${MESSAGE_COUNT - 1}`);
    // The stream is open and its catch-up is over: from here on every reload is
    // caused by the writes below.
    await expect.poll(async () => (await pageReloads()).applied).toBeGreaterThan(0);
    const before = await pageReloads();

    // Hold the first live reload's response (a snapshot taken when only the
    // middle entry exists) while a later write is announced, the way a
    // multi-megabyte response can still be in transit when the next one starts.
    // With serialised reloads that later request only starts once the first
    // settles, so the test lets go below once the page has provably heard of
    // the later write without starting a second reload.
    let reloads = 0;
    let releaseHeld = () => {};
    const held = new Promise<void>((resolve) => (releaseHeld = resolve));
    await page.route(
      (url) => url.pathname === "/api/session" && !url.searchParams.has("from"),
      async (route) => {
        reloads += 1;
        const n = reloads;
        // In the report nothing reloads after the run's last write; drop later
        // stray reloads so they can't paper over a rolled-back model.
        if (n > 2) {
          await route.abort();
          return;
        }
        const response = await route.fetch();
        if (n === 1) {
          await held;
          await route.fulfill({ response });
          return;
        }
        await route.fulfill({ response });
      },
    );

    const marker = `LIVE_LARGE_RACE_${testInfo.workerIndex}_${Date.now()}`;
    const middle = assistantTextEntry(lastId, `${marker}_MIDDLE`);
    appendEntry(sessionsDir, name, middle.entry);
    await expect.poll(() => reloads, { timeout: 15000 }).toBeGreaterThan(0);
    await expect
      .poll(async () => (await pageReloads()).events, { timeout: 15000 })
      .toBe(before.events + 1);
    appendEntry(sessionsDir, name, assistantTextEntry(middle.id, `${marker}_FINAL`).entry);
    await expect
      .poll(async () => (await pageReloads()).events, { timeout: 15000 })
      .toBe(before.events + 2);
    // The page has heard of the later write and must not fetch for it while the
    // first reload is still in flight.
    expect((await pageReloads()).started).toBe(before.started + 1);
    releaseHeld();

    const messages = page.locator("#messages");
    await expect(messages).toContainText(`${marker}_FINAL`, { timeout: 15000 });
    // Let the held, older response land; the final entry must survive it.
    await expect.poll(() => reloads, { timeout: 15000 }).toBeGreaterThan(1);
    await expect
      .poll(async () => (await pageReloads()).applied, { timeout: 15000 })
      .toBeGreaterThanOrEqual(before.applied + 2);
    // Let what was applied reach the screen.
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
    await expect(messages).toContainText(`${marker}_MIDDLE`);
    await expect(messages).toContainText(`${marker}_FINAL`);
  });
});
