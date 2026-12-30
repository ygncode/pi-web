import type { Page, Route, TestInfo } from "@playwright/test";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import {
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeIdleSession,
  writeSession,
} from "../lib/sessions";

// The "btw" floating scratch-chat opens from the git bar. It runs its own
// `pi --mode rpc` worker (the stub on PATH answers it) keyed by a per-parent
// btw session, so a sent message flows worker -> session JSONL -> SSE -> render,
// exactly like the main composer. The window is desktop-oriented; on mobile it
// is kept mutually exclusive with the composer, so these specs gate on layout.

test.describe("btw floating scratch-chat (stubbed pi)", () => {
  test("opens from the git bar, shows the empty state, and closes", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const cwd = realWorkingDir();
    const { entries } = buildSession({ cwd });
    const id = writeSession(sessionsDir, uniqueSessionName(testInfo, "btw"), entries);

    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    test.skip(
      await isMobileLayout(page),
      "btw window is desktop-oriented; mobile keeps it mutually exclusive with the composer",
    );

    const btwBtn = page.locator("#pi-btw-button");
    await expect(btwBtn).toBeVisible();
    await expect(btwBtn).toHaveAttribute("aria-expanded", "false");
    await btwBtn.click();

    const win = page.locator(".pi-btw-window");
    await expect(win).toBeVisible();
    await expect(btwBtn).toHaveAttribute("aria-expanded", "true");
    // No btw session yet -> empty state.
    await expect(win.locator(".pi-btw-empty")).toBeVisible();

    await win.locator(".pi-btw-close").click();
    await expect(win).toBeHidden();
    await expect(btwBtn).toHaveAttribute("aria-expanded", "false");
  });

  test("sending a message renders the optimistic user bubble and running state", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const cwd = realWorkingDir();
    const { entries } = buildSession({ cwd });
    const id = writeSession(sessionsDir, uniqueSessionName(testInfo, "btw"), entries);

    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    test.skip(
      await isMobileLayout(page),
      "btw window is desktop-oriented; mobile keeps it mutually exclusive with the composer",
    );

    await page.locator("#pi-btw-button").click();
    const win = page.locator(".pi-btw-window");
    await expect(win).toBeVisible();

    const prompt = `btw-${testInfo.workerIndex}-${Date.now()}`;
    await win.locator("#pi-btw-input").fill(prompt);
    await win.locator("#pi-btw-send").click();

    // Input clears immediately; the optimistic user bubble renders the prompt.
    await expect(win.locator("#pi-btw-input")).toHaveValue("");
    await expect(win.locator(".pi-btw-msg.user")).toContainText(prompt);

    // Creating the btw session + sending flips the window into the running state
    // (the "working" assistant bubble). The canonical worker reply arrives via
    // the per-session SSE reload — covered for the worker path by chat.spec; the
    // btw session file lands in a per-cwd subdir the e2e fsnotify watcher races,
    // so we assert the deterministic optimistic + running render here.
    await expect(win.locator(".pi-btw-msg.working")).toBeVisible();
  });
});

test.describe("btw window whose live connection announces nothing", () => {
  // On WebKit the service worker hides requests from page.route().
  test.use({ serviceWorkers: "block" });

  /** `handle` gets the requests for the event stream of the btw chat, not of its page. */
  async function openWindow(page: Page, sessionsDir: string, testInfo: TestInfo, handle?: (route: Route) => unknown) {
    const id = writeIdleSession(
      sessionsDir,
      uniqueSessionName(testInfo, "btw"),
      buildSession({ cwd: realWorkingDir() }).entries,
    );
    const isBtwStream = ({ pathname, searchParams }: URL) =>
      pathname === "/events" && !["__all__", id].includes(searchParams.get("id")!);
    if (handle) await page.route(isBtwStream, handle);
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    test.skip(await isMobileLayout(page), "the btw window is made for desktop layouts");
    await page.locator("#pi-btw-button").click();
  }

  async function ask(page: Page, text: string) {
    await page.locator("#pi-btw-input").fill(text);
    await page.locator("#pi-btw-send").click();
  }

  const reply = (page: Page, text: string) =>
    page.locator(".pi-btw-window").getByText(`Stub reply: ${text}`);

  test("shows a reply that came before the connection opened", async ({ page, sessionsDir }, testInfo) => {
    let letOpen = () => {};
    const mayOpen = new Promise<void>((resolve) => (letOpen = resolve));
    await openWindow(page, sessionsDir, testInfo, async (route) => {
      await mayOpen;
      await route.continue();
    });
    const session = page.waitForResponse((r) => r.url().includes("/api/btw/new"));
    await ask(page, "early");
    const { id } = await (await session).json();
    await expect
      .poll(async () => (await page.request.get(`/api/session?id=${id}`)).text())
      .toContain("Stub reply: early");
    letOpen();
    await expect(reply(page, "early")).toBeVisible();
  });

  test("shows a reply without any connection", async ({ page, sessionsDir }, testInfo) => {
    await openWindow(page, sessionsDir, testInfo, () => {});
    await ask(page, "unannounced");
    await expect(reply(page, "unannounced")).toBeVisible({ timeout: 15000 });
  });

  test("shows a reply after the window was closed and opened again", async ({ page, sessionsDir }, testInfo) => {
    await openWindow(page, sessionsDir, testInfo);
    await ask(page, "one");
    await expect(reply(page, "one")).toBeVisible();
    await page.locator(".pi-btw-close").click();
    await page.locator("#pi-btw-button").click();
    await expect(page.locator("#pi-btw-send")).not.toHaveClass(/cancel/);
    await ask(page, "two");
    await expect(reply(page, "two")).toBeVisible();
  });
});
