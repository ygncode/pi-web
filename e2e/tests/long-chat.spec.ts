import type { Page } from "@playwright/test";
import { removeServer, sendMessage, startQuietServer } from "../lib/machines";
import type { StartedServer } from "../lib/server";
import {
  appendEntry,
  assistantTextEntry,
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeIdleSession,
} from "../lib/sessions";
import { collapseScratchpad, expect, openSessionOutline, test } from "../lib/test";

// In a long chat the browser skips the messages off screen (skip-offscreen.js). Whatever
// goes to a place in the chat has to end there all the same.

const COUNT = 360; // more than MANY_ROWS there

// Short and long ones in turns: with a wrong height every place would be off.
const textOf = (i: number) =>
  i % 3 ? `Message ${i}.` : `Message ${i}.\n\n${Array.from({ length: 12 }, (_, line) => `Line ${line} of ${i}. ${"word ".repeat(20)}`).join("\n\n")}`;

let server: StartedServer;

test.beforeEach(async ({ page }, testInfo) => {
  // The shared server would send only the end of such a session.
  server = await startQuietServer(`agent-long-chat-${testInfo.project.name.replaceAll(" ", "-")}-${testInfo.workerIndex}`, {
    env: { PI_WEB_LARGE_SESSION_THRESHOLD: "5000" },
  });
  await collapseScratchpad(page);
});

test.afterEach(() => removeServer(server));

async function openLongChat(page: Page, name: string, query = (_: string[]) => "") {
  const { entries, lastId } = buildSession({ cwd: realWorkingDir() });
  const ids: string[] = [];
  let parentId = lastId;
  for (let i = 0; i < COUNT; i += 1) {
    const { id, entry } = assistantTextEntry(parentId, textOf(i));
    entries.push(entry);
    ids.push(id);
    parentId = id;
  }
  const id = writeIdleSession(server.sessionsDir, name, entries);
  await page.goto(`${server.baseURL}/session?id=${encodeURIComponent(id)}${query(ids)}`);
  await expect(page.locator("#messages")).toContainText(`Message ${COUNT - 1}.`);
  await expectSkipped(page, ids[10]);
  return { id, ids };
}

const expectSkipped = (page: Page, entryId: string) =>
  expect(page.locator(`#entry-${entryId}`)).toHaveCSS("content-visibility", "auto");

/** How far the middle of a message is from that of the chat, once the page stands still. */
async function distanceFromMiddle(page: Page, entryId: string) {
  const measure = () =>
    page.locator(`#entry-${entryId}`).evaluate((element) => {
      const message = element.getBoundingClientRect();
      const chat = document.getElementById("content")!.getBoundingClientRect();
      return Math.round(message.top + message.height / 2 - chat.top - chat.height / 2);
    });
  let before = NaN;
  await expect
    .poll(async () => {
      const last = before;
      before = await measure();
      return before === last;
    }, { intervals: [250] })
    .toBe(true);
  return Math.abs(before);
}

const fromEnd = (page: Page) =>
  page.locator("#content").evaluate((chat) => Math.round(chat.scrollHeight - chat.scrollTop - chat.clientHeight));

test("messages off screen are skipped, and the chat opens at its very end", async ({ page }, testInfo) => {
  const { ids } = await openLongChat(page, uniqueSessionName(testInfo, "long-open"));
  await expect(page.locator(`#entry-${ids[COUNT - 1]}`)).toBeInViewport();
  await expect.poll(() => fromEnd(page)).toBeLessThan(3);

  // With other widths the heights are others, and the places stay right.
  const size = page.viewportSize()!;
  await page.setViewportSize({ width: size.width - 60, height: size.height });
  await page.waitForTimeout(300);
  await expectSkipped(page, ids[10]);
  await expect.poll(() => fromEnd(page)).toBeLessThan(3);
});

test("a link and the outline lead to the middle of the screen", async ({ page }, testInfo) => {
  const { ids } = await openLongChat(
    page,
    uniqueSessionName(testInfo, "long-link"),
    (all) => `&leafId=${all[COUNT - 1]}&targetId=${all[40]}`,
  );
  await expect(page.locator(`#entry-${ids[40]}`)).toBeInViewport();
  expect(await distanceFromMiddle(page, ids[40])).toBeLessThan(20);

  await openSessionOutline(page);
  for (const target of [22, 290, 131]) {
    await page.locator("#tree-search").evaluate((field: HTMLInputElement, value) => {
      field.value = value;
      field.dispatchEvent(new Event("input", { bubbles: true }));
    }, `Message ${target}.`);
    await page.locator(`#tree-container .tree-node[data-id="${ids[target]}"]`).dispatchEvent("click");
    await expect(page.locator(`#entry-${ids[target]}`)).toBeInViewport();
    expect(await distanceFromMiddle(page, ids[target]), `message ${target}`).toBeLessThan(20);
  }
});

test("the browser's search finds a message that was never on screen", async ({ page, browserName }, testInfo) => {
  const { ids } = await openLongChat(page, uniqueSessionName(testInfo, "long-find"));
  const found = await page.evaluate(() => {
    getSelection()!.removeAllRanges();
    // Backwards from the end.
    const find = (window as unknown as { find?: (text: string, ...options: boolean[]) => boolean }).find;
    return find ? find.call(window, "Line 7 of 12.", false, true, true) : null;
  });
  test.skip(found === null, `${browserName} has no window.find here`);
  expect(found).toBe(true);
  await expect(page.locator(`#entry-${ids[12]}`)).toBeInViewport();
});

test("scrolling up through messages that were never shown does not jump", async ({ page, isMobile }, testInfo) => {
  test.skip(isMobile, "the wheel is for a mouse");
  const { ids } = await openLongChat(page, uniqueSessionName(testInfo, "long-scroll"));
  await expect.poll(() => fromEnd(page)).toBeLessThan(3);
  await page.locator("#content").hover();
  let jumps = 0;
  for (let i = 0; i < 25; i += 1) {
    // The message in the middle moves down by what was scrolled, or less, never up.
    const probe = await page.evaluateHandle(() => {
      const { left, top, width, height } = document.getElementById("content")!.getBoundingClientRect();
      const places = document.elementsFromPoint(left + width / 2, top + height / 2);
      return places.find((element) => element.id.startsWith("entry-")) ?? null;
    });
    const top = () => probe.evaluate((element) => element?.getBoundingClientRect().top ?? null);
    const before = await top();
    await page.mouse.wheel(0, -150);
    await page.waitForTimeout(120);
    const after = await top();
    if (before !== null && after !== null && (after - before < -3 || after - before > 160)) jumps += 1;
  }
  expect(jumps).toBe(0);
  await expect(page.locator(`#entry-${ids[COUNT - 1]}`)).not.toBeInViewport();
});

test("the place is kept when another session was shown", async ({ page }, testInfo) => {
  const other = await openLongChat(page, uniqueSessionName(testInfo, "long-other"));
  const { id, ids } = await openLongChat(page, uniqueSessionName(testInfo, "long-place"));
  const message = page.locator(`#entry-${ids[33]}`);
  await message.evaluate((element) => element.scrollIntoView({ block: "center" }));
  await expect(message).toBeInViewport();
  await distanceFromMiddle(page, ids[33]);
  const top = () => message.evaluate((element) => element.getBoundingClientRect().top);
  const before = await top();
  const open = (session: string) =>
    page.evaluate((value) => history.pushState({}, "", `/session?id=${encodeURIComponent(value)}`), session);
  await open(other.id);
  await expect(page.locator(`#entry-${other.ids[COUNT - 1]}`)).toBeInViewport();
  await open(id);
  await expectSkipped(page, ids[10]);
  await expect(message).toBeInViewport();
  await distanceFromMiddle(page, ids[33]);
  expect(Math.abs((await top()) - before)).toBeLessThan(20);
});

test("an answer is followed to its end, and leaves whoever reads above alone", async ({ page }, testInfo) => {
  const name = uniqueSessionName(testInfo, "long-follow");
  const { ids } = await openLongChat(page, name);
  await sendMessage(page, "[[stream:40:30]] write something long");
  await expect(page.locator("#messages")).toContainText("word40", { timeout: 20_000 });
  await expect.poll(() => fromEnd(page)).toBeLessThan(30);
  await expect(page.locator(".follow-button")).toHaveCount(0);

  const message = page.locator(`#entry-${ids[48]}`);
  await message.evaluate((element) => element.scrollIntoView({ block: "center" }));
  await expect(page.locator(".follow-button")).toBeVisible();
  await distanceFromMiddle(page, ids[48]);
  const top = () => message.evaluate((element) => element.getBoundingClientRect().top);
  const before = await top();
  const newest = await page.locator('#messages [id^="entry-"]').last().evaluate((element) => element.id.slice(6));
  const answer = assistantTextEntry(newest, textOf(300));
  appendEntry(server.sessionsDir, name, answer.entry);
  await expect(page.locator(`#entry-${answer.id}`)).toBeAttached();
  // Longer than a smooth scroll to the bottom takes.
  await page.waitForTimeout(700);
  expect(Math.abs((await top()) - before)).toBeLessThan(3);

  await page.locator(".follow-button").click();
  await expect(page.locator(`#entry-${answer.id}`)).toBeInViewport();
  await expect.poll(() => fromEnd(page)).toBeLessThan(3);
});
