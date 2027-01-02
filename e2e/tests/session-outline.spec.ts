import type { Page } from "@playwright/test";
import {
  test,
  expect,
  openCommandMenu,
  outlineIds,
  collapseScratchpad,
  isMobileLayout,
} from "../lib/test";
import { uniqueSessionName, writeSession } from "../lib/sessions";

// A long session loads only its newest entries in full, plus an outline of every
// entry, so the Outline tab, its search and the session totals still cover the
// whole conversation. The e2e server cuts sessions over 100 entries to the last
// 50 (lib/server.ts), so this 151-entry session is cut and EARLY_INDEX starts
// outside the loaded tail.
const MESSAGE_COUNT = 150; // + 1 header => 151 entries, > 100 threshold
const EARLY_INDEX = 4; // a user message (even index) well before the 50-entry tail
const EARLY_MARKER = "OUTLINE_EARLY_MARKER";

function buildLongSession(): unknown[] {
  const cwd = "/home/user/demo-project";
  const base = Date.parse("2026-05-06T00:00:00.000Z");
  const ts = (i: number) => new Date(base + i * 1000).toISOString();
  const entries: unknown[] = [
    { type: "session", version: 3, id: "019e0000-0000-7000-8000-0000000a0001", timestamp: ts(0), cwd },
  ];
  let parentId: string | null = null;
  for (let i = 0; i < MESSAGE_COUNT; i += 1) {
    const id = `o${String(i).padStart(6, "0")}`;
    const role = i % 2 === 0 ? "user" : "assistant";
    const text = i === EARLY_INDEX ? EARLY_MARKER : `outline body ${i}`;
    entries.push({
      type: "message",
      id,
      parentId,
      timestamp: ts(i + 1),
      message: { role, content: [{ type: "text", text }], timestamp: base + (i + 1) * 1000 },
    });
    parentId = id;
  }
  return entries;
}

async function openOutline(page: import("@playwright/test").Page) {
  if (await isMobileLayout(page)) {
    // Mobile: the sidebar is an off-screen drawer.
    await page.locator("#tree-toggle").dispatchEvent("click");
    await expect(page.locator("#sidebar")).toHaveClass(/open/);
  } else if (await page.evaluate(() => document.body.classList.contains("sidebar-collapsed"))) {
    // Desktop: the sidebar remembers being hidden; show it again.
    await page.locator("#tree-toggle").click();
  }
  await page.locator('[aria-controls="sidebar-outline-panel"]').click();
  await expect(page.locator("#sidebar-outline-panel")).toBeVisible();
}

test.describe("session outline (long session, partial content)", () => {
  test.describe.configure({ retries: 2 });

  test("outline, search and totals cover the whole session; clicking an early entry loads it", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    await collapseScratchpad(page);
    const id = writeSession(sessionsDir, uniqueSessionName(testInfo, "outline"), buildLongSession());
    await page.goto(`/session?id=${encodeURIComponent(id)}`);

    // Only the tail is loaded: the early message is not in the conversation yet.
    await expect(page.locator("#load-earlier-banner")).toBeVisible({ timeout: 15_000 });
    await expect(page.locator("#messages")).not.toContainText(EARLY_MARKER);

    // Totals count every message, not just the loaded tail (75 user + 75 assistant).
    await expect(page.locator(".info-item", { hasText: "Messages:" })).toContainText("75 user");
    await expect(page.locator(".info-item", { hasText: "Messages:" })).toContainText("75 assistant");

    await openOutline(page);
    // The default filter shows every user and assistant message: all 150, not 50.
    await expect(page.locator("#tree-status")).toContainText("/ 151 entries");

    // Search finds a message that is only in the outline.
    await page.locator("#tree-search").fill(EARLY_MARKER);
    const hit = page.locator("#tree-container .tree-node", { hasText: EARLY_MARKER });
    await expect(hit).toHaveCount(1);

    // Clicking it loads the missing range and shows the message.
    await hit.click();
    await expect(page.locator("#messages")).toContainText(EARLY_MARKER, { timeout: 15_000 });
  });
});

test("a long outline opens at the message on screen, and all of it can be scrolled to", async ({ page, sessionsDir, browserName }, testInfo) => {
  await collapseScratchpad(page);
  const entries = buildLongSession() as { id: string; parentId: string | null }[];
  for (let i = MESSAGE_COUNT; i < 900; i += 1) {
    entries.push({ ...entries.at(-1)!, id: `o${String(i).padStart(6, "0")}`, parentId: entries.at(-1)!.id });
  }
  const id = writeSession(sessionsDir, uniqueSessionName(testInfo, "outline-long"), entries);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator("#tree-status")).toContainText("/ 901 entries");
  const rows = page.locator("#tree-container .tree-node");
  // No rows while another tab is open.
  await expect(rows).toHaveCount(0);

  await openOutline(page);
  const active = page.locator("#tree-container .tree-node.active");
  await expect(active).toBeInViewport({ ratio: 0.9 });
  // The header entry is no part of the conversation and comes last. Few rows are in the page at a time.
  expect(await outlineIds(page)).toEqual([...entries.slice(1), entries[0]].map(({ id }) => id));
  expect(await rows.count()).toBeLessThan(150);

  // The place of a row is right also where the rows before it are not in the page.
  const list = page.locator("#tree-container");
  const first = rows.filter({ hasText: EARLY_MARKER });
  await list.evaluate((element) => (element.scrollTop = 0));
  await expect(first).toBeInViewport({ ratio: 0.9 });
  const [listBox, rowBox] = [(await list.boundingBox())!, (await first.boundingBox())!];
  expect(Math.round(rowBox.y - listBox.y - 4)).toBe(EARLY_INDEX * Math.round(rowBox.height));

  // The keyboard reaches the list, and scrolls it also after the row with the focus is gone.
  await list.evaluate((element) => (element.scrollTop = 0));
  await expect(first).toBeInViewport();
  await first.focus();
  await list.evaluate((element) => (element.scrollTop = element.scrollHeight / 2));
  await expect(list).toBeFocused();
  const middle = await list.evaluate((element) => element.scrollTop);
  await page.keyboard.press("PageUp");
  await expect.poll(() => list.evaluate((element) => element.scrollTop)).toBeLessThan(middle);
  await page.locator('#sidebar-outline-panel [data-filter="all"]').focus();
  await page.keyboard.press("Tab");
  // Safari goes on from a button only to fields, unless the user has changed that.
  if (!/webkit/i.test(browserName)) await expect(list).toBeFocused();

  // A search from far down, and back.
  await list.evaluate((element) => (element.scrollTop = element.scrollHeight));
  await page.locator("#tree-search").fill(EARLY_MARKER);
  await expect(first).toBeInViewport();
});

test.describe("Outline in the session menu", () => {
  const tab = (page: Page, name: string) => page.locator("#sidebar").getByRole("tab", { name });

  async function openLongSession(page: Page, sessionsDir: string, name: string) {
    await collapseScratchpad(page);
    await page.addInitScript(() => {
      if (!localStorage.getItem("pi-web:v1:left-sidebar-tab")) {
        localStorage.setItem("pi-web:v1:left-sidebar-tab", "projects");
      }
    });
    const id = writeSession(sessionsDir, name, buildLongSession());
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
  }

  async function chooseOutline(page: Page) {
    await openCommandMenu(page, '[data-action="outline"]');
    await expect(tab(page, "Outline")).toHaveAttribute("aria-selected", "true");
    await expect(tab(page, "Outline")).toBeFocused();
    await expect(page.locator("#tree-container .tree-node").first()).toBeAttached();
    await expect(page.locator("#tree-status")).toContainText("/ 151 entries");
    await expect(page.locator("#tree-search")).toBeInViewport({ ratio: 0.99 });
  }

  test("opens the closed sidebar on the outline, also right after loading", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    await page.addInitScript(() => {
      if (!sessionStorage.getItem("closed")) {
        localStorage.setItem("pi-share:v1:sidebar-collapsed", "true");
        sessionStorage.setItem("closed", "1");
      }
    });
    await openLongSession(page, sessionsDir, uniqueSessionName(testInfo, "outline-menu"));
    await chooseOutline(page);

    // Remembered, as after a click on the tab.
    await page.reload();
    await expect(tab(page, "Outline")).toHaveAttribute("aria-selected", "true");
  });

  test("switches an open sidebar and never closes it", async ({ page, sessionsDir }, testInfo) => {
    await openLongSession(page, sessionsDir, uniqueSessionName(testInfo, "outline-open"));
    test.skip(await isMobileLayout(page), "the open drawer covers the menu button");
    await expect(tab(page, "Projects")).toHaveAttribute("aria-selected", "true");
    await chooseOutline(page);
    await chooseOutline(page);
  });
});
