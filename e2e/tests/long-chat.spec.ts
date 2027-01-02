import type { Page } from "@playwright/test";
import { sendMessage } from "../lib/machines";
import {
  appendEntry,
  assistantTextEntry,
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeIdleSession,
} from "../lib/sessions";
import { collapseScratchpad, expect, openSessionOutline, test } from "../lib/test";

// Messages off screen are not laid out (content-visibility in session.css), so their
// heights are guessed until they are shown. Everything that goes to a place in the chat
// has to end there all the same.

const COUNT = 90; // fewer than the e2e server cuts (lib/server.ts), so all are on the page

// Short and long ones in turns: no guess is right for both.
const textOf = (i: number) =>
  i % 3 ? `Message ${i}.` : `Message ${i}.\n\n${Array.from({ length: 12 }, (_, line) => `Line ${line} of ${i}. ${"word ".repeat(20)}`).join("\n\n")}`;

async function openLongChat(page: Page, sessionsDir: string, name: string, query = (_: string[]) => "") {
  const { entries, lastId } = buildSession({ cwd: realWorkingDir() });
  const ids: string[] = [];
  let parentId = lastId;
  for (let i = 0; i < COUNT; i += 1) {
    const { id, entry } = assistantTextEntry(parentId, textOf(i));
    entries.push(entry);
    ids.push(id);
    parentId = id;
  }
  const id = writeIdleSession(sessionsDir, name, entries);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}${query(ids)}`);
  await expect(page.locator("#messages")).toContainText(`Message ${COUNT - 1}.`);
  return { id, ids };
}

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

test("messages off screen are skipped, and the chat opens at its very end", async ({ page, sessionsDir }, testInfo) => {
  const { ids } = await openLongChat(page, sessionsDir, uniqueSessionName(testInfo, "long-open"));
  await expect(page.locator(`#entry-${ids[COUNT - 1]}`)).toBeInViewport();
  await expect.poll(() => fromEnd(page)).toBeLessThan(3);
  await expect(page.locator(`#entry-${ids[10]}`)).toHaveCSS("content-visibility", "auto");
});

test("a link and the outline lead to the middle of the screen", async ({ page, sessionsDir }, testInfo) => {
  const { ids } = await openLongChat(
    page,
    sessionsDir,
    uniqueSessionName(testInfo, "long-link"),
    (all) => `&leafId=${all[COUNT - 1]}&targetId=${all[40]}`,
  );
  await expect(page.locator(`#entry-${ids[40]}`)).toBeInViewport();
  expect(await distanceFromMiddle(page, ids[40])).toBeLessThan(20);

  await openSessionOutline(page);
  for (const target of [22, 70, 31]) {
    await page.locator("#tree-search").evaluate((field: HTMLInputElement, value) => {
      field.value = value;
      field.dispatchEvent(new Event("input", { bubbles: true }));
    }, `Message ${target}.`);
    await page.locator(`#tree-container .tree-node[data-id="${ids[target]}"]`).dispatchEvent("click");
    await expect(page.locator(`#entry-${ids[target]}`)).toBeInViewport();
    expect(await distanceFromMiddle(page, ids[target]), `message ${target}`).toBeLessThan(20);
  }
});

test("the browser's search finds a message that was never on screen", async ({ page, browserName, sessionsDir }, testInfo) => {
  const { ids } = await openLongChat(page, sessionsDir, uniqueSessionName(testInfo, "long-find"));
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

test("scrolling up through messages that were never shown does not jump", async ({ page, isMobile, sessionsDir }, testInfo) => {
  test.skip(isMobile, "the wheel is for a mouse");
  const { ids } = await openLongChat(page, sessionsDir, uniqueSessionName(testInfo, "long-scroll"));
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

test("the place is kept when another session was shown", async ({ page, sessionsDir }, testInfo) => {
  const other = await openLongChat(page, sessionsDir, uniqueSessionName(testInfo, "long-other"));
  const { id, ids } = await openLongChat(page, sessionsDir, uniqueSessionName(testInfo, "long-place"));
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
  await expect(message).toBeInViewport();
  await distanceFromMiddle(page, ids[33]);
  expect(Math.abs((await top()) - before)).toBeLessThan(20);
});

test("an answer is followed to its end, and leaves whoever reads above alone", async ({ page, sessionsDir }, testInfo) => {
  const name = uniqueSessionName(testInfo, "long-follow");
  const { ids } = await openLongChat(page, sessionsDir, name);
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
  appendEntry(sessionsDir, name, answer.entry);
  await expect(page.locator(`#entry-${answer.id}`)).toBeAttached();
  // Longer than a smooth scroll to the bottom takes.
  await page.waitForTimeout(700);
  expect(Math.abs((await top()) - before)).toBeLessThan(3);

  await page.locator(".follow-button").click();
  await expect(page.locator(`#entry-${answer.id}`)).toBeInViewport();
  await expect.poll(() => fromEnd(page)).toBeLessThan(3);
});
