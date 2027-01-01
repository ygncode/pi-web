import type { Locator, Page } from "@playwright/test";
import { releaseRun } from "../lib/chat";
import { fakeVisualViewport, setVisualViewport } from "../lib/keyboard";
import { sendMessage } from "../lib/machines";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import {
  assistantTextEntry,
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeIdleSession,
} from "../lib/sessions";

// Regression guard for "can't see the chat input box": iOS lays the on-screen
// keyboard over the page and shrinks only the visual viewport, on an iPad in
// landscape as well, which gets the desktop layout. Playwright cannot open a
// real keyboard, so these tests drive window.visualViewport and with it the
// handler in setupSessionGlobals.

test.describe("on-screen keyboard", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(
      testInfo.project.name === "Desktop Firefox",
      "no Firefox with an overlaying keyboard: iOS browsers are all WebKit",
    );
  });

  async function openSession(page: Page, sessionsDir: string, testInfo) {
    const { entries, lastId } = buildSession({ cwd: realWorkingDir() });
    // Usage makes the context ring appear.
    (entries.at(-1) as any).message.usage = {
      input: 1331,
      output: 220,
      cacheRead: 6144,
      cacheWrite: 0,
      totalTokens: 7695,
    };
    const long = assistantTextEntry(
      lastId,
      Array.from({ length: 60 }, (_, i) => `Paragraph ${i}`).join("\n\n") + "\n\nThe very end.",
    );
    const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "kbd"), [
      ...entries,
      long.entry,
    ]);
    await fakeVisualViewport(page);
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");
    await expect(page.locator("#pi-chat-message")).toBeVisible();
  }

  /** The keyboard of the bug report: 53% of an iPad's height in landscape. */
  async function openKeyboard(page: Page, { offsetTop = 0 } = {}) {
    const layoutHeight = await page.evaluate(() => document.documentElement.clientHeight);
    const height = Math.round(layoutHeight * 0.47);
    await setVisualViewport(page, { height, offsetTop });
    return { top: offsetTop, bottom: offsetTop + height };
  }

  async function expectWithin(locator: Locator, area: { top: number; bottom: number }) {
    await expect(async () => {
      const box = (await locator.boundingBox())!;
      expect(box.height).toBeGreaterThan(0);
      expect(box.y).toBeGreaterThanOrEqual(area.top - 1);
      expect(box.y + box.height).toBeLessThanOrEqual(area.bottom + 1);
    }).toPass({ timeout: 5000 });
  }

  const shellHeight = (page: Page) =>
    page.locator("#app").evaluate((app) => app.getBoundingClientRect().bottom);

  test("composer stays above it, also when it has grown", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    await openSession(page, sessionsDir, testInfo);
    const composer = page.locator("#pi-chat-composer");
    const atRest = await shellHeight(page);

    const visible = await openKeyboard(page);
    await expectWithin(composer, visible);

    await page.locator("#pi-chat-message").fill(Array(30).fill("line").join("\n"));
    await expectWithin(composer, visible);
    await expectWithin(page.locator("#pi-chat-message"), visible);
    await expectWithin(page.locator("#pi-chat-send"), visible);

    await page.locator("#content").evaluate((el) => (el.scrollTop = el.scrollHeight));
    const end = page.getByText("The very end.");
    await expectWithin(end, {
      top: visible.top,
      bottom: (await composer.boundingBox())!.y,
    });

    await page.locator("#pi-chat-expand").click();
    await expectWithin(composer, visible);

    await setVisualViewport(page, null);
    await expect.poll(() => shellHeight(page)).toBe(atRest);
  });

  test("the scroll-to-bottom button stays in view, also above a long draft", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    await openSession(page, sessionsDir, testInfo);
    const visible = await openKeyboard(page);
    const content = page.locator("#content");
    const button = page.locator(".follow-button.visible");
    const header = (await page.locator(".session-header-bar").boundingBox())!;

    for (const lines of [1, 30]) {
      await page.locator("#pi-chat-message").fill(Array(lines).fill("line").join("\n"));
      await expect(async () => {
        await content.evaluate((el) => (el.scrollTop = el.scrollHeight / 2));
        await expect(button).toBeVisible({ timeout: 1000 });
      }).toPass({ timeout: 15000 });
      await expectWithin(button, { top: header.y + header.height, bottom: visible.bottom });
      // Fails when something covers it.
      await button.click();
      await expect(page.locator(".follow-button")).toHaveCount(0);
    }
  });

  test("composer follows a pan, a rotation and the hardware keyboard bar", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    await openSession(page, sessionsDir, testInfo);
    const composer = page.locator("#pi-chat-composer");

    const panned = await openKeyboard(page, { offsetTop: 120 });
    await expectWithin(composer, panned);
    await expectWithin(page.locator(".session-header-bar"), panned);
    await expect
      .poll(async () => {
        const box = (await composer.boundingBox())!;
        return Math.abs(box.y + box.height - panned.bottom);
      })
      .toBeLessThanOrEqual(1);

    const { width, height } = page.viewportSize()!;
    await page.setViewportSize({ width: Math.max(height, 500), height: Math.max(width, 700) });
    await expectWithin(composer, await openKeyboard(page));

    await page.setViewportSize({ width, height });
    await expectWithin(composer, await openKeyboard(page));

    const layoutHeight = await page.evaluate(() => document.documentElement.clientHeight);
    await setVisualViewport(page, { height: layoutHeight - 55 });
    await expectWithin(composer, { top: 0, bottom: layoutHeight - 55 });

    // iOS can keep an offset after the keyboard has gone.
    await setVisualViewport(page, { height: layoutHeight, offsetTop: 24 });
    await expect.poll(() => shellHeight(page)).toBe(layoutHeight);
  });

  test("pinch zoom does not resize the layout", async ({ page, sessionsDir }, testInfo) => {
    await openSession(page, sessionsDir, testInfo);
    const atRest = await page.locator("#pi-chat-composer").boundingBox();
    const layoutHeight = await page.evaluate(() => document.documentElement.clientHeight);

    await setVisualViewport(page, { height: layoutHeight / 2, offsetTop: 100, scale: 2 });

    await expect(page.locator(".session-header-bar")).toHaveAttribute("style", /100px/);
    await expect(page.locator("html")).not.toHaveClass(/pi-keyboard-open/);
    expect(await page.locator("#pi-chat-composer").boundingBox()).toEqual(atRest);
  });

  test("menus of the composer stay in view", async ({ page, sessionsDir }, testInfo) => {
    await openSession(page, sessionsDir, testInfo);
    const visible = await openKeyboard(page);

    await page.locator("#pi-chat-message").fill("/");
    await expect(page.locator(".slash-item").first()).toBeVisible();
    await expectWithin(page.locator("#pi-chat-slash-popup"), visible);
    await page.locator("#pi-chat-message").fill("");

    await page.locator("#pi-chat-model-label").click();
    await expect(page.locator("#pi-chat-model-search")).toBeVisible();
    await expectWithin(page.locator("#pi-chat-model-popup"), visible);
    await page.locator("#pi-chat-message").click();

    await page.locator("#pi-chat-thinking-label").click();
    await expectWithin(page.locator("#pi-chat-thinking-popup"), visible);
    await page.locator("#pi-chat-message").click();

    await page.locator("#pi-chat-context-usage").click();
    const header = (await page.locator(".session-header-bar").boundingBox())!;
    await expectWithin(page.locator("#pi-chat-context-popover"), {
      top: header.y + header.height,
      bottom: visible.bottom,
    });
  });

  test("the queue gives way to the message box", async ({ page, sessionsDir }, testInfo) => {
    await openSession(page, sessionsDir, testInfo);
    const textarea = page.locator("#pi-chat-message");
    await textarea.fill("task A [[slow:15000]]");
    await page.locator("#pi-chat-send").click();
    await expect(page.locator("#pi-chat-cancel")).toBeVisible();
    for (const count of [1, 2, 3]) {
      await textarea.fill(`queued ${count}`);
      await page.locator("#pi-chat-send").click();
      await expect(page.locator(".pi-queue-item")).toHaveCount(count, { timeout: 15000 });
    }

    const visible = await openKeyboard(page);
    await textarea.fill(Array(30).fill("line").join("\n"));
    await expectWithin(page.locator("#pi-chat-composer"), visible);
    await expectWithin(page.locator(".pi-queue-header"), visible);
    await expectWithin(textarea, visible);
    await expectWithin(page.locator("#pi-chat-send"), visible);
  });

  test("command palette and btw fit above it", async ({ page, sessionsDir }, testInfo) => {
    await openSession(page, sessionsDir, testInfo);

    await page.locator("#pi-btw-button").click();
    const btw = page.locator(".pi-btw-window");
    await expect(btw).toBeVisible();
    const atRest = await btw.boundingBox();
    const visible = await openKeyboard(page);
    await expectWithin(btw, visible);
    await expectWithin(page.locator("#pi-btw-input"), visible);
    const desktop = !(await isMobileLayout(page));
    // The size is saved a frame after a resize.
    const savedHeight = () =>
      page.evaluate(async () => {
        for (let i = 0; i < 3; i++) await new Promise((next) => requestAnimationFrame(next));
        return JSON.parse(localStorage.getItem("pi-btw:window")!).height;
      });
    // Nothing is saved yet if the keyboard came before the first save.
    if (desktop) expect([undefined, Math.round(atRest!.height)]).toContain(await savedHeight());
    await setVisualViewport(page, null);
    await expect.poll(() => btw.boundingBox()).toEqual(atRest);
    if (desktop) expect(await savedHeight()).toBe(Math.round(atRest!.height));
    await btw.locator(".pi-btw-close").click();

    await page.keyboard.press("ControlOrMeta+k");
    await expect(page.locator("#session-palette-search")).toBeVisible();
    await openKeyboard(page);
    await expectWithin(page.locator(".command-palette"), visible);
  });
});

test("an expanded message box leaves room for its buttons", async ({ page, sessionsDir }, testInfo) => {
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "expanded"), entries);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");

  const box = page.locator("#pi-chat-message");
  const action = page.locator("#pi-chat-send, #pi-chat-cancel").filter({ visible: true });
  await page.locator("#pi-chat-expand").click();
  await expect(box).toHaveCSS("overflow-y", "auto");
  await expect.poll(async () => (await box.boundingBox())!.height).toBeGreaterThan(250);

  await sendMessage(page, "a long run [[slow:held]]");
  for (const text of ["first", "second", "third"]) {
    await sendMessage(page, text);
    await expect(page.locator(".pi-queue-item").filter({ hasText: text })).toBeVisible();
  }
  await expect(action).toBeInViewport({ ratio: 0.99 });
  // A phone on its side.
  await page.setViewportSize({ width: 800, height: 360 });
  await expect(action).toBeInViewport({ ratio: 0.99 });
  await expect(box).toBeInViewport();
  releaseRun(id);
});
