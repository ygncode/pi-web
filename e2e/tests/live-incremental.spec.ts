import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { lowDensityInWebKit } from "../lib/density";
import { releaseRun } from "../lib/chat";
import { test, expect, collapseScratchpad } from "../lib/test";
import { realWorkingDir, uniqueSessionName } from "../lib/sessions";

// Incremental live updates (docs/sequence-flows/live-reload.md): a live update
// fetches /api/session?since=<loaded end>&hash=<fingerprint> and gets only the
// appended entries; anything that breaks the append-only assumption falls back
// to the full fetch. Every test checks the page ends up identical to a fresh
// load of the same file.
//
// The e2e server's large-session threshold is 100 entries with a 50-entry
// tail (lib/server.ts).
const SUBDIR = "--home-user-demo-project--";
// Big enough that a full reload is unmistakable next to a one-entry window.
const PADDING = "lorem ipsum dolor sit amet ".repeat(80);

let idSeq = 0;
function makeIds(prefix: string) {
  return () => `${prefix}-${(idSeq++).toString(36)}`;
}

interface SessionFile {
  id: string;
  path: string;
  lastId: string;
  nextId: () => string;
}

function writeSession(sessionsDir: string, name: string, messages: number, cwd: string): SessionFile {
  const suffix = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const nextId = makeIds(`li-${suffix}`);
  const base = Date.now() - messages * 1000;
  const lines: unknown[] = [
    { type: "session", version: 3, id: `019e0000-0000-7000-8000-${suffix}`, timestamp: new Date(base).toISOString(), cwd },
  ];
  let parentId: string | null = null;
  for (let i = 0; i < messages; i += 1) {
    const id = nextId();
    lines.push({
      type: "message",
      id,
      parentId,
      timestamp: new Date(base + (i + 1) * 1000).toISOString(),
      message: {
        role: i % 2 === 0 ? "user" : "assistant",
        content: [{ type: "text", text: `body ${i} ${PADDING}` }],
        timestamp: base + (i + 1) * 1000,
      },
    });
    parentId = id;
  }
  const path = join(sessionsDir, SUBDIR, name);
  writeFileSync(path, lines.map((l) => JSON.stringify(l)).join("\n") + "\n");
  return { id: name, path, lastId: parentId as string, nextId };
}

function appendMessage(file: SessionFile, role: "user" | "assistant", text: string) {
  const id = file.nextId();
  appendFileSync(
    file.path,
    JSON.stringify({
      type: "message",
      id,
      parentId: file.lastId,
      timestamp: new Date().toISOString(),
      message: { role, content: [{ type: "text", text }], timestamp: Date.now() },
    }) + "\n",
  );
  file.lastId = id;
  return id;
}

interface Fetch {
  url: URL;
  bytes: number;
}

// Records every /api/session request the page makes (URL, synchronously) and
// fills in its body size once the response is read.
function watchSessionFetches(page: Page) {
  const fetches: Fetch[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.pathname !== "/api/session") return;
    const record: Fetch = { url, bytes: -1 };
    fetches.push(record);
    void request
      .response()
      .then((response) => response?.body())
      .then((body) => {
        if (body) record.bytes = body.length;
      })
      .catch(() => {});
  });
  const live = () =>
    fetches.filter((f) => f.url.searchParams.has("since") || !hasWindowParams(f.url));
  return {
    all: fetches,
    since: () => fetches.filter((f) => f.url.searchParams.has("since")),
    full: () => live().filter((f) => !f.url.searchParams.has("since") && !f.url.searchParams.has("paginate")),
    clear: () => fetches.splice(0, fetches.length),
    // Body sizes arrive after the request; wait until every one is known.
    settled: () => expect.poll(() => fetches.every((f) => f.bytes >= 0), { timeout: 10000 }).toBe(true),
  };
}

function hasWindowParams(url: URL) {
  return url.searchParams.has("from") || url.searchParams.has("paginate");
}

// The rendered conversation: entry ids + text, in order, plus header stats.
async function snapshot(page: Page) {
  return page.evaluate(() => {
    const list = document.querySelector("#messages-list") || document.querySelector("#messages");
    const entries = Array.from(list?.querySelectorAll('[id^="entry-"]') || [])
      .filter((el) => !el.closest("#chat-preview-stream"))
      .map((el) => `${el.id}|${(el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 160)}`);
    const stats = Array.from(document.querySelectorAll(".header-info .info-item"))
      .map((el) => (el.textContent || "").replace(/\s+/g, " ").trim())
      .filter((t) => !t.startsWith("Date:"));
    const banner = document.querySelector("#load-earlier-banner")?.textContent?.replace(/\s+/g, " ").trim() || "";
    return { entries, stats, banner, title: document.title };
  });
}

/** Resolves with a function that waits until the server has announced a write to this session. */
async function listenForReload(baseURL: string, id: string) {
  const stream = new AbortController();
  const response = await fetch(`${baseURL}/events?id=${encodeURIComponent(id)}`, { signal: stream.signal });
  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
  let received = "";
  const readUntil = async (text: string) => {
    while (!received.includes(text)) {
      const { value, done } = await reader.read();
      if (done) throw new Error(`the event stream ended before ${JSON.stringify(text)}`);
      received += value;
    }
  };
  // The server registers a listener before it sends this first line.
  await readUntil(":ok");
  return async () => {
    await readUntil("data: reload");
    stream.abort();
  };
}

async function open(page: Page, id: string) {
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator("#messages")).toBeVisible();
}

async function loadEverything(page: Page) {
  const button = page.locator("#load-earlier-banner .load-earlier-button");
  for (let i = 0; i < 5 && (await button.count()) > 0; i += 1) {
    await button.click();
    await expect(page.locator("#load-earlier-banner .load-earlier-button[disabled]")).toHaveCount(0, {
      timeout: 10000,
    });
  }
  await expect(page.locator("#load-earlier-banner")).toHaveCount(0, { timeout: 10000 });
}

// After live updates, the page must match a fresh load of the same file. A
// fresh tail-first load holds only the last tail while the live page keeps its
// original tail plus what arrived, so: the fresh page's entries are the live
// page's last entries, stats and title are equal; then, with everything loaded
// on both ("Load earlier"), the conversations are identical.
//
// The fresh page lives in its own browser context: the browser allows six
// HTTP/1.1 connections per origin and each session tab holds SSE streams
// open, so a second tab in the same context can stall its fetches.
async function expectMatchesFreshLoad(page: Page, id: string) {
  const browser = page.context().browser();
  if (!browser) throw new Error("no browser");
  const context = await browser.newContext({
    baseURL: new URL(page.url()).origin,
    viewport: page.viewportSize(),
    serviceWorkers: "block",
  });
  await context.addInitScript(() => {
    try {
      localStorage.setItem("pi-web:v1:cat:enabled", "false");
      localStorage.setItem("pi-web:v1:artifacts:include", "");
      localStorage.setItem("pi-web:v1:right-sidebar-collapsed", "true");
    } catch {
      /* ignore */
    }
  });
  const fresh = await context.newPage();
  await open(fresh, id);
  // A long session opens with its end; the totals come last, with the outline.
  await expect(fresh.locator(".header-info")).not.toContainText("…");
  const want = await snapshot(fresh);
  await expect
    .poll(
      async () => {
        const got = await snapshot(page);
        return {
          tail: got.entries.slice(-want.entries.length),
          stats: got.stats,
          title: got.title,
        };
      },
      { timeout: 10000 },
    )
    .toEqual({ tail: want.entries, stats: want.stats, title: want.title });
  await loadEverything(fresh);
  await loadEverything(page);
  const all = await snapshot(fresh);
  await context.close();
  await expect.poll(async () => snapshot(page), { timeout: 10000 }).toEqual(all);
}

test.describe("incremental live updates", () => {
  // In WebKit a service-worker-controlled page skips page.route / responses.
  test.use({ serviceWorkers: "block", ...lowDensityInWebKit });

  test("a large session's live update fetches only the appended entry and matches a fresh load", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const file = writeSession(sessionsDir, uniqueSessionName(testInfo, "li-big"), 150, "/home/user/x");
    const fetches = watchSessionFetches(page);
    await open(page, file.id);
    await expect(page.locator("#messages")).toContainText("body 149");
    await expect(page.locator("#load-earlier-banner")).toBeVisible();
    fetches.clear();

    const markers: string[] = [];
    for (let i = 0; i < 5; i += 1) {
      const marker = `LI_APPEND_${i}_${testInfo.workerIndex}_${Date.now()}`;
      markers.push(marker);
      appendMessage(file, i % 2 ? "user" : "assistant", marker);
      await expect(page.locator("#messages")).toContainText(marker, { timeout: 15000 });
    }

    // Only incremental fetches, each small, none for the whole session.
    await fetches.settled();
    expect(fetches.full()).toEqual([]);
    expect(fetches.since().length).toBeGreaterThan(0);
    for (const f of fetches.since()) {
      expect(f.url.searchParams.get("hash")).toBeTruthy();
      expect(f.url.searchParams.get("outline")).toBe("1");
      expect(f.bytes).toBeLessThan(8 * 1024);
    }
    const since = fetches.since().map((f) => Number(f.url.searchParams.get("since")));
    expect(since[0]).toBe(151);
    expect([...since].sort((a, b) => a - b)).toEqual(since);
    // Still tail-first: the earlier messages are not pulled in.
    await expect(page.locator("#load-earlier-banner")).toBeVisible();
    await expect(page.locator("#messages")).not.toContainText("body 0 ");

    await expectMatchesFreshLoad(page, file.id);
    for (const marker of markers) await expect(page.locator("#messages")).toContainText(marker);
  });

  test("a small session (under the threshold) updates incrementally too", async ({ page, sessionsDir }, testInfo) => {
    const file = writeSession(sessionsDir, uniqueSessionName(testInfo, "li-small"), 6, "/home/user/x");
    const fetches = watchSessionFetches(page);
    await open(page, file.id);
    await expect(page.locator("#messages")).toContainText("body 5");
    fetches.clear();

    const marker = `LI_SMALL_${testInfo.workerIndex}_${Date.now()}`;
    appendMessage(file, "assistant", marker);
    await expect(page.locator("#messages")).toContainText(marker, { timeout: 15000 });
    expect(fetches.full()).toEqual([]);
    expect(fetches.since().length).toBeGreaterThan(0);
    expect(fetches.since()[0].url.searchParams.has("outline")).toBe(false);
    await expectMatchesFreshLoad(page, file.id);
  });

  test("a file rewritten mid-session falls back to a full reload and matches a fresh load", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const file = writeSession(sessionsDir, uniqueSessionName(testInfo, "li-rewrite"), 150, "/home/user/x");
    const fetches = watchSessionFetches(page);
    await open(page, file.id);
    await expect(page.locator("#messages")).toContainText("body 149");
    appendMessage(file, "assistant", "BEFORE_REWRITE");
    await expect(page.locator("#messages")).toContainText("BEFORE_REWRITE", { timeout: 15000 });
    fetches.clear();

    // Truncate the last 10 entries and rewrite an earlier one (same length
    // file would fool a count check; the fingerprint catches it).
    const lines = readFileSync(file.path, "utf8").trimEnd().split("\n").slice(0, -10);
    const edited = JSON.parse(lines[120]);
    edited.message.content = [{ type: "text", text: "REWRITTEN_EARLIER_ENTRY" }];
    lines[120] = JSON.stringify(edited);
    file.lastId = JSON.parse(lines.at(-1) as string).id;
    writeFileSync(file.path, lines.join("\n") + "\n");
    const marker = `LI_AFTER_REWRITE_${Date.now()}`;
    appendMessage(file, "assistant", marker);

    await expect(page.locator("#messages")).toContainText(marker, { timeout: 15000 });
    await expect(page.locator("#messages")).not.toContainText("BEFORE_REWRITE");
    await expect(page.locator("#messages")).not.toContainText("body 149");
    expect(fetches.since().length).toBeGreaterThan(0);
    expect(fetches.full().length).toBeGreaterThan(0);
    await expectMatchesFreshLoad(page, file.id);

    // After the fallback it is incremental again.
    fetches.clear();
    const next = `LI_NEXT_${Date.now()}`;
    appendMessage(file, "user", next);
    await expect(page.locator("#messages")).toContainText(next, { timeout: 15000 });
    expect(fetches.full()).toEqual([]);
    await expectMatchesFreshLoad(page, file.id);
  });

  test("a rename (session_info) updates the title through an incremental fetch", async ({ page, sessionsDir }, testInfo) => {
    const file = writeSession(sessionsDir, uniqueSessionName(testInfo, "li-rename"), 150, "/home/user/x");
    const fetches = watchSessionFetches(page);
    await open(page, file.id);
    await expect(page.locator("#messages")).toContainText("body 149");
    fetches.clear();

    const title = `Renamed ${testInfo.workerIndex} ${Date.now()}`;
    appendFileSync(
      file.path,
      JSON.stringify({ type: "session_info", timestamp: new Date().toISOString(), name: title }) + "\n",
    );
    await expect(page).toHaveTitle(new RegExp(title), { timeout: 15000 });
    expect(fetches.full()).toEqual([]);
    expect(fetches.since().length).toBeGreaterThan(0);
    await expectMatchesFreshLoad(page, file.id);
  });

  test("entries written while the stream is down are caught up on reconnect", async ({ page, baseURL, sessionsDir }, testInfo) => {
    const file = writeSession(sessionsDir, uniqueSessionName(testInfo, "li-reconnect"), 150, "/home/user/x");
    await page.addInitScript(() => {
      const Real = window.EventSource;
      const opened: EventSource[] = [];
      class Tracked extends Real {
        constructor(url: string | URL, init?: EventSourceInit) {
          super(url, init);
          opened.push(this);
        }
      }
      window.EventSource = Tracked as typeof EventSource;
      (window as unknown as { __dropStream: () => void }).__dropStream = () => {
        for (const es of opened) es.close();
      };
    });
    const fetches = watchSessionFetches(page);
    await open(page, file.id);
    await expect(page.locator("#messages")).toContainText("body 149");

    await page.evaluate(() => (window as unknown as { __dropStream: () => void }).__dropStream());
    // Another listener hears of the write, so this page would have too.
    const announced = await listenForReload(baseURL!, file.id);
    const marker = `LI_OFFLINE_${testInfo.workerIndex}_${Date.now()}`;
    appendMessage(file, "assistant", marker);
    await announced();
    await expect(page.locator("#messages")).not.toContainText(marker);
    fetches.clear();

    // `online` reconnects; the stream's open runs the catch-up.
    await page.evaluate(() => window.dispatchEvent(new Event("online")));
    await expect(page.locator("#messages")).toContainText(marker, { timeout: 15000 });
    expect(fetches.full()).toEqual([]);
    expect(fetches.since().length).toBeGreaterThan(0);
    await expectMatchesFreshLoad(page, file.id);
  });

  test("appends during a stub-pi run land without full reloads and match a fresh load", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const file = writeSession(sessionsDir, uniqueSessionName(testInfo, "li-run"), 150, realWorkingDir());
    await collapseScratchpad(page);
    const fetches = watchSessionFetches(page);
    await open(page, file.id);
    await expect(page.locator("#messages")).toContainText("body 149");
    await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");
    fetches.clear();

    await page.locator("#pi-chat-message").fill("Run it [[steps:3:held]]");
    await page.locator("#pi-chat-send").click();
    const messages = page.locator("#messages-list");
    for (const step of [1, 2, 3]) {
      await expect(messages).toContainText(`Step ${step}: Run it`, { timeout: 15000 });
      releaseRun(file.id);
    }
    await expect(messages).toContainText("Stub reply: Run it", { timeout: 15000 });
    await expect(page.locator("#pi-chat-status")).toHaveText("idle", { timeout: 15000 });
    await expect(page.locator("#chat-preview-stream")).toHaveCount(0);

    await fetches.settled();
    expect(fetches.full()).toEqual([]);
    for (const f of fetches.since()) expect(f.bytes).toBeLessThan(16 * 1024);
    await expectMatchesFreshLoad(page, file.id);
  });

  test("a finished preview stays when the first running status arrives after it", async ({ page, sessionsDir }, testInfo) => {
    const file = writeSession(sessionsDir, uniqueSessionName(testInfo, "li-late-status"), 6, realWorkingDir());
    await collapseScratchpad(page);
    await open(page, file.id);
    await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");
    await expect(page.locator("#pi-chat-status")).toHaveText("idle", { timeout: 15000 });

    let answerStatus = () => {};
    const statusHeld = new Promise<void>((resolve) => (answerStatus = resolve));
    await page.route(
      (url) => url.pathname === "/api/worker-status",
      async (route) => {
        await statusHeld;
        await route.continue();
      },
    );
    await page.locator("#pi-chat-message").fill("Explain it [[textend:held]]");
    await page.locator("#pi-chat-send").click();
    releaseRun(file.id);
    const reply = "Stub reply: Explain it";
    const preview = page.locator("#chat-preview-stream");
    await expect(preview).toContainText(reply, { timeout: 15000 });
    await expect(preview).toHaveClass(/done/);

    answerStatus();
    await expect(page.locator("#pi-chat-status")).toHaveText("running", { timeout: 15000 });
    await expect(preview).toContainText(reply);
    await expect(page.locator(`#messages-list [id^="entry-"]`, { hasText: reply })).toHaveCount(0);

    releaseRun(file.id);
    await expect(page.locator(`#messages-list [id^="entry-"]`, { hasText: reply })).toHaveCount(1, { timeout: 15000 });
    releaseRun(file.id);
    await expect(preview).toHaveCount(0, { timeout: 15000 });
  });

  // The blink: pi sends text_end before writing the message (it writes at
  // message_end, after the tool call streams). The `done` preview triggers a
  // reload that finds nothing new; the finished text must stay on screen until
  // the entry lands.
  test("a finished preview never leaves the screen before its entry lands", async ({ page, sessionsDir }, testInfo) => {
    const file = writeSession(sessionsDir, uniqueSessionName(testInfo, "li-blink"), 6, realWorkingDir());
    await collapseScratchpad(page);
    await open(page, file.id);
    await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");

    // Sample the screen on every frame: is the reply text visible anywhere
    // (preview or real entry)? Record any frame where it isn't, once it was.
    const reply = "Stub reply: Explain it";
    await page.evaluate((text) => {
      const w = window as unknown as {
        __gaps: number;
        __seen: boolean;
        __stop: boolean;
        __reloads: number;
        __frames: number;
      };
      w.__frames = 0;
      w.__reloads = 0;
      window.addEventListener("pi-session-reload", () => (w.__reloads += 1));
      w.__gaps = 0;
      w.__seen = false;
      w.__stop = false;
      const tick = () => {
        if (w.__stop) return;
        const visible = (document.querySelector("#messages")?.textContent || "").includes(text);
        if (visible) w.__seen = true;
        else if (w.__seen) w.__gaps += 1;
        w.__frames += 1;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, reply);

    await page.locator("#pi-chat-message").fill("Explain it [[textend:held]]");
    await page.locator("#pi-chat-send").click();
    const reloads = () => page.evaluate(() => (window as unknown as { __reloads: number }).__reloads);
    // A busy browser can go without a frame for longer than a stage of this test
    // takes, so give the sampler above frames to look at before moving on.
    const sampleFrames = async () => {
      const frames = () => page.evaluate(() => (window as unknown as { __frames: number }).__frames);
      const sampled = await frames();
      await expect.poll(frames, { timeout: 15000 }).toBeGreaterThan(sampled + 2);
    };
    // The reload for the user's own entry is over before the reply starts, so
    // the next one is the one the finished preview triggers.
    await expect(page.locator(`#messages-list [id^="entry-"]`, { hasText: "Explain it" })).toHaveCount(1, {
      timeout: 15000,
    });
    await expect.poll(reloads, { timeout: 15000 }).toBeGreaterThan(0);
    const before = await reloads();
    releaseRun(file.id);

    const preview = page.locator("#chat-preview-stream");
    await expect(preview).toContainText(reply, { timeout: 15000 });
    await expect(preview).toHaveClass(/done/);
    // The entry is not written yet; the done reload has come and gone.
    await expect.poll(reloads, { timeout: 15000 }).toBeGreaterThan(before);
    await sampleFrames();
    await expect(preview).toContainText(reply);
    await expect(page.locator(`#messages-list [id^="entry-"]`, { hasText: reply })).toHaveCount(0);

    // message_end writes it: the real entry replaces the preview text.
    releaseRun(file.id);
    await expect(page.locator(`#messages-list [id^="entry-"]`, { hasText: reply })).toHaveCount(1, { timeout: 15000 });
    releaseRun(file.id);
    await expect(page.locator("#pi-chat-status")).toHaveText("idle", { timeout: 15000 });
    await expect(preview).toHaveCount(0);
    await sampleFrames();

    const result = await page.evaluate(() => {
      const w = window as unknown as { __gaps: number; __seen: boolean; __stop: boolean };
      w.__stop = true;
      return { gaps: w.__gaps, seen: w.__seen };
    });
    expect(result.seen).toBe(true);
    expect(result.gaps).toBe(0);
    await expectMatchesFreshLoad(page, file.id);
  });
});


