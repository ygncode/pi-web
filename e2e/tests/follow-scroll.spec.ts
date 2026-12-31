import type { Page, TestInfo } from "@playwright/test";
import { releaseRun } from "../lib/chat";
import { sendMessage } from "../lib/machines";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import {
  appendEntry,
  assistantTextEntry,
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeIdleSession,
  writeSession,
} from "../lib/sessions";

// Regression for the "scroll to bottom" button appearing after the agent
// finishes even though the viewport is already pinned to the bottom.
//
// Mechanism: when the streaming chat preview is finalized/cleared the scroll
// container (#content) shrinks, so the browser clamps scrollTop downward and
// dispatches a `scroll` event. The follow controller used to read that downward
// clamp as the user scrolling up — flipping its cached `following` flag false
// while we were still at the bottom — and then surfaced the button. The fix
// keeps follow engaged when the clamp leaves us at the bottom (web/src/session/
// live/live-follow.js) and decides the button on the live scroll position
// (live-events.js). Here we reproduce that relayout by adding then removing a
// tall spacer while pinned to the bottom, which produces the same clamp.
test.describe("follow scroll", () => {
  test("downward clamp at the bottom does not surface the scroll-to-bottom button", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { entries, lastId } = buildSession();
    // Make #content much taller than its viewport so it is actually scrollable
    // and the follow-scroll logic is engaged.
    const tall = Array.from({ length: 80 }, (_, i) => `Filler line ${i}.`).join("\n\n");
    const { entry: tallEntry } = assistantTextEntry(lastId, tall);
    entries.push(tallEntry);
    const name = uniqueSessionName(testInfo, "follow");
    const id = writeSession(sessionsDir, name, entries);

    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    await expect(page.locator("#messages")).toContainText("Filler line 0.");

    // #content is the active scroll container in this app (the window itself is
    // not scrollable). Confirm it actually overflows before relying on it.
    expect(
      await page.evaluate(() => {
        const c = document.getElementById("content");
        return !!c && c.scrollHeight > c.clientHeight;
      }),
    ).toBe(true);

    // Add a tall spacer and pin #content to the very bottom so the controller
    // records that we are following at the bottom.
    await page.evaluate(() => {
      const messages = document.getElementById("messages");
      const spacer = document.createElement("div");
      spacer.id = "e2e-clamp-spacer";
      spacer.style.height = "1500px";
      messages?.appendChild(spacer);
      const content = document.getElementById("content");
      if (content) content.scrollTop = content.scrollHeight;
    });

    await expect
      .poll(() =>
        page.evaluate(() => {
          const c = document.getElementById("content");
          return c ? c.scrollHeight - c.scrollTop - c.clientHeight < 80 : false;
        }),
      )
      .toBe(true);

    // Remove the spacer: #content shrinks, scrollTop is clamped downward, and the
    // browser dispatches a `scroll` event — the exact bug trigger.
    await page.evaluate(() => {
      document.getElementById("e2e-clamp-spacer")?.remove();
    });

    // We never left the bottom, so the follow button must not appear. Poll for a
    // beat so a delayed clamp event still has time to (wrongly) create it.
    await expect(page.locator(".follow-button")).toHaveCount(0);
    await page.waitForTimeout(300);
    await expect(page.locator(".follow-button")).toHaveCount(0);

    // Sanity: we are still pinned at the bottom after the clamp.
    expect(
      await page.evaluate(() => {
        const c = document.getElementById("content");
        return c ? c.scrollHeight - c.scrollTop - c.clientHeight < 80 : false;
      }),
    ).toBe(true);
  });

  test("scrolling up shows the button although the window is reported shorter than the page", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { entries, lastId } = buildSession();
    const tall = Array.from({ length: 80 }, (_, i) => `Filler line ${i}.`).join("\n\n");
    entries.push(assistantTextEntry(lastId, tall).entry);
    const id = writeSession(sessionsDir, uniqueSessionName(testInfo, "follow-short"), entries);
    // What an iPad can report; the button then never appeared.
    await page.addInitScript(() =>
      Object.defineProperty(window, "innerHeight", {
        get: () => document.documentElement.clientHeight - 24,
      }),
    );
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    await expect(page.locator("#messages")).toContainText("Filler line 79.");

    const content = page.locator("#content");
    const button = page.locator(".follow-button.visible");
    // Repeated: the page may still be scrolling down to the end by itself.
    await expect(async () => {
      await content.evaluate((el) => (el.scrollTop = el.scrollHeight / 2));
      await expect(button).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 15000 });
    await button.click();
    await expect(page.locator(".follow-button")).toHaveCount(0);
    await expect
      .poll(() => content.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight))
      .toBeLessThan(80);
  });

  test("the button of a session does not stay behind in the next one", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const cwd = realWorkingDir();
    const write = (prefix: string) => {
      const { entries, lastId } = buildSession({ cwd });
      const tall = Array.from({ length: 80 }, (_, i) => `${prefix} line ${i}.`).join("\n\n");
      entries.push(assistantTextEntry(lastId, tall).entry);
      return writeIdleSession(sessionsDir, uniqueSessionName(testInfo, prefix), entries);
    };
    const [first, second] = [write("first"), write("second")];
    await page.addInitScript(() => localStorage.setItem("pi-web:v1:left-sidebar-tab", "sessions"));
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(first)}`);
    await expect(page.locator("#messages")).toContainText("first line 79.");
    await expect(async () => {
      await page.locator("#content").evaluate((el) => (el.scrollTop = el.scrollHeight / 2));
      await expect(page.locator(".follow-button.visible")).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 15000 });

    if (await isMobileLayout(page)) await page.locator("#tree-toggle").dispatchEvent("click");
    await page
      .locator(`#sidebar-sessions-panel a[href="/session?id=${encodeURIComponent(second)}"]`)
      .click();
    await expect(page.locator("#messages")).toContainText("second line 79.");
    // The next session opens at its end, where there is nothing to scroll to.
    await expect(page.locator(".follow-button")).toHaveCount(0);
  });

  // In Firefox, removing the preview during a smooth scroll left the reply below the
  // edge, but only sometimes. This checks the cause, which does not depend on timing.
  test("no smooth scroll starts while the preview is on the page", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { entries, lastId } = buildSession({ cwd: realWorkingDir() });
    const tall = Array.from({ length: 80 }, (_, i) => `Filler line ${i}.`).join("\n\n");
    entries.push(assistantTextEntry(lastId, tall).entry);
    const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "smooth"), entries);
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    await expect(page.locator("#messages")).toContainText("Filler line 79.");

    const content = page.locator("#content");
    const scrolls = await content.evaluateHandle((el) => {
      const started: string[] = [];
      const scrollTo = el.scrollTo.bind(el) as (options: ScrollToOptions) => void;
      el.scrollTo = ((options: ScrollToOptions) => {
        if (document.getElementById("chat-preview-stream")) started.push(options.behavior!);
        scrollTo(options);
      }) as typeof el.scrollTo;
      return started;
    });
    const entry = (text: string) =>
      page.locator('#messages [id^="entry-"]').filter({ hasText: text });
    const fromBottom = () =>
      content.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight);

    await sendMessage(page, "follow me [[steps:2:held]]");
    await expect(entry("follow me").first()).toBeVisible();
    releaseRun(id);
    await expect(entry("Step 1").first()).toBeInViewport();
    expect(await scrolls.jsonValue()).toContain("auto");
    expect(await scrolls.jsonValue()).not.toContain("smooth");

    // Whoever scrolls up stays there, also when the run ends.
    await content.hover();
    await expect(async () => {
      await content.evaluate((el) => (el.scrollTop = 100));
      await expect(page.locator(".follow-button.visible")).toBeVisible({ timeout: 1000 });
    }).toPass();
    const reading = await content.evaluate((el) => el.scrollTop);
    releaseRun(id);
    await expect(entry("Stub reply: follow me")).toHaveCount(1);
    await expect(page.locator("#chat-preview-stream")).toHaveCount(0);
    expect(await fromBottom()).toBeGreaterThan(80);
    expect(await content.evaluate((el) => el.scrollTop)).toBe(reading);
  });
});

test.describe("the reply after sending", () => {
  const fromBottom = (page: Page) =>
    page.locator("#content").evaluate((c) => Math.round(c.scrollHeight - c.scrollTop - c.clientHeight));

  async function openAtEnd(page: Page, sessionsDir: string, testInfo: TestInfo) {
    const { entries, lastId } = buildSession({ cwd: realWorkingDir() });
    const tall = Array.from({ length: 60 }, (_, i) => `Filler line ${i}.`).join("\n\n");
    const last = assistantTextEntry(lastId, tall);
    entries.push(last.entry as never);
    const name = uniqueSessionName(testInfo, "follow-self");
    const id = writeIdleSession(sessionsDir, name, entries);
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");
    await expect(page.locator(`#entry-${last.id}`)).toBeAttached();
    await expect.poll(() => fromBottom(page)).toBeLessThan(5);
    return { name, id, lastId: last.id };
  }

  test("text that grows is followed after the line Working… has gone", async ({ page, sessionsDir }, testInfo) => {
    await page.addInitScript(() => {
      const sources: EventSource[] = ((window as any).__sources = []);
      window.EventSource = class extends EventSource {
        constructor(url: string | URL, init?: EventSourceInit) {
          super(url, init);
          sources.push(this);
        }
      };
    });
    const { id } = await openAtEnd(page, sessionsDir, testInfo);
    await sendMessage(page, "Is it seen? [[slow:held]]");
    await expect(page.locator("#chat-preview-stream .preview-label")).toBeInViewport({ timeout: 15_000 });
    // The first news of the run makes the preview 18 px taller, and the page follows in
    // the next frame. On a busy computer both can come late.
    await expect(page.locator("#chat-preview-stream:not(.chat-preview-waiting)")).toBeVisible({ timeout: 15_000 });
    // The page's own scroll after that is over.
    await page.waitForTimeout(600);
    await expect.poll(() => fromBottom(page)).toBeLessThan(5);

    // The first text is finished, which takes the line away, and something else lands
    // before the browser tells that it moved the page. In real sending that is by chance.
    await page.evaluate(async () => {
      const preview = (content: string, done: boolean) => {
        const event = new MessageEvent("chat-preview", { data: JSON.stringify({ content, done }) });
        for (const source of (window as any).__sources) source.dispatchEvent(event);
      };
      const content = document.getElementById("content")!;
      preview("First.", false);
      await new Promise((resolve) => setTimeout(resolve, 600));
      preview("First.", true);
      void content.scrollTop;
      const more = document.createElement("div");
      more.style.cssText = "height: 400px; flex: none";
      document.getElementById("chat-preview-stream")!.before(more);
      await new Promise((resolve) => setTimeout(resolve, 600));
      preview("First.\n\nAnd the rest.", false);
    });
    await expect.poll(() => fromBottom(page)).toBeLessThan(5);
    await expect(page.getByText("And the rest.")).toBeInViewport();
    releaseRun(id);
  });

  test("messages of several lines, sent one after the other", async ({ page, sessionsDir }, testInfo) => {
    await openAtEnd(page, sessionsDir, testInfo);
    for (const word of ["First", "Second", "Third"]) {
      await sendMessage(page, `${word} question. ${"lorem ".repeat(130)}`);
      const reply = page.locator('#messages [id^="entry-"]', { hasText: `Stub reply: ${word} question.` });
      await expect(reply).toBeInViewport({ timeout: 15_000 });
      await expect.poll(() => fromBottom(page)).toBeLessThan(5);
      await expect(page.locator(".follow-button")).toHaveCount(0);
    }
  });

  test("the reply is followed when the queue panel goes away just as it lands", async ({ page, sessionsDir }, testInfo) => {
    // A message sent just before the last run is over shows as a row above the message box
    // until its own run ends. The chat gets higher then, and the browser moves the page up.
    // Here a block of that height goes away right before the reply is put on the page, so
    // the browser has not told yet that it moved it. In real sending that is by chance.
    await page.addInitScript(() => {
      const realFetch = window.fetch;
      window.fetch = async (input, init) => {
        const response = await realFetch(input, init);
        const { pathname } = new URL(input instanceof Request ? input.url : input, location.href);
        if (pathname !== "/api/session" || !response.ok) return response;
        const text = await response.text();
        const data = JSON.parse(text);
        // Reading a real body would take until after the next frame.
        const json = async () => {
          const panel = document.getElementById("e2e-queue-panel");
          if (panel && data.entries?.at(-1)?.message?.role === "assistant") {
            panel.remove();
            (window as any).__wentAway = ((window as any).__wentAway || 0) + 1;
          }
          return data;
        };
        return Object.assign(new Response(text, response), { json });
      };
    });
    await openAtEnd(page, sessionsDir, testInfo);
    for (const [index, word] of ["First", "Second", "Third"].entries()) {
      const roomTaken = await page.evaluate(() => {
        const content = document.getElementById("content")!;
        const before = content.clientHeight;
        const panel = document.createElement("div");
        panel.id = "e2e-queue-panel";
        panel.style.height = "130px";
        document.getElementById("pi-chat-composer")!.prepend(panel);
        return before - content.clientHeight;
      });
      expect(roomTaken).toBeGreaterThan(100);
      await sendMessage(page, `${word} question. ${"lorem ".repeat(130)}`);
      const reply = page.locator('#messages [id^="entry-"]', { hasText: `Stub reply: ${word} question.` });
      await expect(reply).toBeInViewport({ timeout: 15_000 });
      await expect.poll(() => fromBottom(page)).toBeLessThan(5);
      expect(await page.evaluate(() => (window as any).__wentAway)).toBe(index + 1);
    }
  });

  test("the reply is followed when the queue panel closes and the transcript grows in the same frame", async ({ page, sessionsDir }, testInfo) => {
    const { id, lastId } = await openAtEnd(page, sessionsDir, testInfo);
    await page.evaluate(() => {
      const panel = document.createElement("div");
      panel.id = "e2e-queue-panel";
      panel.style.height = "130px";
      document.getElementById("pi-chat-composer")!.prepend(panel);
    });
    await sendMessage(page, "Follow this reply [[slow:held]]");
    const preview = page.locator("#chat-preview-stream:not(.chat-preview-waiting)");
    await expect(preview).toBeInViewport({ timeout: 15_000 });
    await expect.poll(() => fromBottom(page)).toBeLessThan(2);
    const layout = await page.evaluate((lastId) => {
      const content = document.getElementById("content")!;
      const before = content.scrollTop;
      document.getElementById("e2e-queue-panel")!.remove();
      const clamped = content.scrollTop;
      const more = document.createElement("div");
      more.style.height = "600px";
      document.getElementById(`entry-${lastId}`)!.append(more);
      // Deliver the clamp's scroll event after new content has already grown the transcript.
      const gap = content.scrollHeight - content.clientHeight - content.scrollTop;
      content.dispatchEvent(new Event("scroll"));
      return { up: before - clamped, gap };
    }, lastId);
    expect(layout.up).toBeGreaterThan(100);
    expect(layout.gap).toBeGreaterThan(300);

    releaseRun(id);
    const reply = page.locator('#messages [id^="entry-"]', { hasText: "Stub reply: Follow this reply" });
    await expect(reply).toBeInViewport({ timeout: 15_000 });
    await expect.poll(() => fromBottom(page)).toBeLessThan(5);
    await expect(page.locator(".follow-button")).toHaveCount(0);
  });

  test("a jump further down during the glide to the end stays there", async ({ page, sessionsDir }, testInfo) => {
    const { name, lastId } = await openAtEnd(page, sessionsDir, testInfo);
    const content = page.locator("#content");
    await content.evaluate((c) => (c.scrollTop = 0));
    await page.locator(".follow-button").click();
    // As find in page does it: by no finger, down, and not to the end.
    const top = await content.evaluate(async (c) => {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      c.scrollTop = c.scrollHeight - c.clientHeight - 300;
      return Math.round(c.scrollTop);
    });
    await expect(page.locator(".follow-button.visible")).toBeVisible();
    const answer = assistantTextEntry(lastId, "Something new.");
    appendEntry(sessionsDir, name, answer.entry);
    await expect(page.locator(`#entry-${answer.id}`)).toBeAttached();
    // Longer than a glide to the end takes.
    await page.waitForTimeout(1500);
    expect(Math.abs((await content.evaluate((c) => c.scrollTop)) - top)).toBeLessThan(3);
  });
});

test.describe("at an older message that a link opened", () => {
  const COUNT = 30;

  function conversation(cwd?: string) {
    const { entries, lastId } = buildSession({ cwd });
    const ids: string[] = [];
    let parentId = lastId;
    for (let i = 0; i < COUNT; i += 1) {
      const { id, entry } = assistantTextEntry(parentId, `Message ${i}. ${"word ".repeat(80)}`);
      entries.push(entry);
      ids.push(id);
      parentId = id;
    }
    return { entries, ids };
  }

  for (const [name, leaf] of [
    ["the chat ends there", COUNT - 4],
    ["the chat goes on", COUNT - 1],
  ] as const) {
    test(`sending a message shows it and the answer: ${name}`, async ({ page, sessionsDir }, testInfo) => {
      const { entries, ids } = conversation(realWorkingDir());
      const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "stay-send"), entries);
      const linked = ids[COUNT - 4];
      await collapseScratchpad(page);
      await page.goto(`/session?id=${encodeURIComponent(id)}&leafId=${ids[leaf]}&targetId=${linked}`);
      await expect(page.locator(`#entry-${linked}`)).toBeInViewport();
      for (const text of ["First question", "Second question"]) {
        await sendMessage(page, text);
        const answer = page.locator('#messages [id^="entry-"]', { hasText: `Stub reply: ${text}` });
        await expect(answer).toBeInViewport({ timeout: 15_000 });
        await expect(page.locator(".follow-button")).toHaveCount(0);
      }
    });
  }

  for (const [name, after] of [
    ["a title", { type: "session_info", name: "A title" }],
    ["a model change", { type: "model_change", provider: "anthropic", modelId: "claude-opus-4-7" }],
  ] as const) {
    test(`a link to the newest message follows, with ${name} after it`, async ({ page, sessionsDir }, testInfo) => {
      const { entries, ids } = conversation();
      const newest = ids[COUNT - 1];
      const last = { ...after, id: `after-${newest}`, parentId: newest, timestamp: new Date().toISOString() };
      entries.push(last as never);
      const name = uniqueSessionName(testInfo, "stay-newest");
      const id = writeIdleSession(sessionsDir, name, entries);
      await collapseScratchpad(page);
      await page.goto(`/session?id=${encodeURIComponent(id)}&leafId=${last.id}&targetId=${newest}`);
      await expect(page.locator(`#entry-${newest}`)).toBeInViewport();
      let parentId = last.id;
      for (const text of [`A long one. ${"word ".repeat(300)}`, "The end."]) {
        const answer = assistantTextEntry(parentId, text);
        appendEntry(sessionsDir, name, answer.entry);
        await expect(page.locator(`#entry-${answer.id}`)).toBeInViewport();
        parentId = answer.id;
      }
      await expect(page.locator(".follow-button")).toHaveCount(0);
    });
  }

  for (const [name, query] of [
    ["the chat ends there", (id: string) => `&leafId=${id}&targetId=${id}`],
    ["without a target", (id: string) => `&leafId=${id}`],
    ["the chat goes on", (id: string, newest: string) => `&leafId=${newest}&targetId=${id}`],
  ] as const) {
    test(`new answers do not move the page: ${name}`, async ({ page, sessionsDir }, testInfo) => {
      const { entries, ids } = conversation();
      const name = uniqueSessionName(testInfo, "stay");
      const id = writeIdleSession(sessionsDir, name, entries);
      const [linked, newest] = [ids[COUNT - 3], ids[COUNT - 1]];
      await collapseScratchpad(page);
      await page.goto(`/session?id=${encodeURIComponent(id)}${query(linked, newest)}`);
      const message = page.locator(`#entry-${linked}`);
      await expect(message).toBeInViewport();
      const top = () => message.evaluate((element) => Math.round(element.getBoundingClientRect().top));
      // The page centers the linked message a moment after it is there.
      let before = NaN;
      await expect
        .poll(async () => {
          const last = before;
          before = await top();
          return before === last;
        })
        .toBe(true);

      let parentId = newest;
      for (const text of ["Short.", "Another one.", `A long one. ${"word ".repeat(300)}`]) {
        const answer = assistantTextEntry(parentId, text);
        appendEntry(sessionsDir, name, answer.entry);
        await expect(page.locator(`#entry-${answer.id}`)).toBeAttached();
        // Longer than a smooth scroll to the bottom takes.
        await page.waitForTimeout(700);
        expect(Math.abs((await top()) - before)).toBeLessThan(3);
        parentId = answer.id;
      }

      await page.locator(".follow-button").click();
      // The page scrolls there smoothly.
      await expect
        .poll(() =>
          page.locator("#content").evaluate((c) => c.scrollHeight - c.scrollTop - c.clientHeight),
        )
        .toBeLessThan(5);
      await expect(page.locator(".follow-button")).toHaveCount(0);
      const next = assistantTextEntry(parentId, "Followed again.");
      appendEntry(sessionsDir, name, next.entry);
      await expect(page.locator(`#entry-${next.id}`)).toBeInViewport();
    });
  }
});
