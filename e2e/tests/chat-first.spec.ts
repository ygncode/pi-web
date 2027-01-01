import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page, Request } from "@playwright/test";
import { activitySession, call, openSteps, steps, text, toggle } from "../lib/activity";
import { hold } from "../lib/hold";
import {
  appendEntry,
  assistantTextEntry,
  realWorkingDir,
  uniqueSessionName,
  writeIdleSession,
} from "../lib/sessions";
import { collapseScratchpad, expect, openSessionOutline, test } from "../lib/test";

// A long session opens with its last 40 entries. The rest of the tail (50 entries on
// the e2e server, see lib/server.ts) and the outline follow without being asked, and
// pictures of tool results when their step is opened.
test.use({ serviceWorkers: "block" });

// 640x480, one color.
const PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAoAAAAHgAQAAAAAdquFJAAAAPUlEQVR42u3BAQ0AAADCoPdPbQ43oAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgzwCX4AABS8wbSgAAAABJRU5ErkJggg==";

const param = (request: Request, name: string) => new URL(request.url()).searchParams.get(name);
const isOutline = (request: Request) => param(request, "outline") === "only";
const isTail = (request: Request) => param(request, "count") === "10";

const longText = (i: number) => `Message ${i}. ${"word ".repeat(60)}`;

/** Header, 4 entries of buildSession, then `count` messages: "Message 0." to the last one. */
function longSession(count = 145) {
  const session = activitySession();
  const ids = Array.from({ length: count }, (_, i) =>
    i % 2 ? session.assistant([text(longText(i))]) : session.user(longText(i)),
  );
  return { ...session, ids };
}

const messages = (page: Page) => page.locator("#messages");
const shownIds = (page: Page) =>
  messages(page)
    .locator('[id^="entry-"]')
    .evaluateAll((elements) => elements.map(({ id }) => id.slice("entry-".length)));

async function open(page: Page, id: string, query = "") {
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}${query}`);
}

test("shows the end first, then the rest without moving what is read", async ({ page, sessionsDir }, testInfo) => {
  const { entries, ids } = longSession();
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "first"), entries);
  const tail = await hold(page, isTail);
  const outline = await hold(page, isOutline);
  await open(page, id);

  await expect(messages(page)).toContainText("Message 144.");
  await tail.arrived;
  expect(await shownIds(page)).toEqual(ids.slice(-40));
  await expect(page.locator(".info-item", { hasText: "Messages:" })).toContainText("…");
  await expect(page.locator("#load-earlier-banner")).toContainText("latest 40 of 150");

  // Reading somewhere in the middle.
  const place = page.locator(`#entry-${ids[112]}`);
  await place.evaluate((element) => element.scrollIntoView({ block: "start" }));
  const top = () => place.evaluate((element) => element.getBoundingClientRect().top);
  const before = await top();
  await tail.release();
  await expect.poll(() => shownIds(page)).toEqual(ids.slice(-50));
  expect(Math.abs((await top()) - before)).toBeLessThan(2);

  await outline.release();
  await expect(page.locator(".info-item", { hasText: "Messages:" })).toContainText("74 user");
  expect(Math.abs((await top()) - before)).toBeLessThan(2);
  await openSessionOutline(page);
  await expect(page.locator("#tree-status")).toContainText("/ 150 entries");
});

test("knows the thinking level that was set before the loaded entries", async ({ page, sessionsDir }, testInfo) => {
  const { entries, ids } = longSession();
  (entries[0] as { cwd: string }).cwd = realWorkingDir();
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "level"), entries);
  await open(page, id);
  // All that loads by itself is there, without the change to "medium" at the start.
  await expect.poll(() => shownIds(page)).toEqual(ids.slice(-50));
  const level = page.locator("#pi-chat-thinking-label");
  await expect(level).toHaveText("medium");
  await page.locator("#pi-chat-message").focus();
  await page.keyboard.press("Shift+Tab");
  await expect(level).toHaveText("high");
});

test("stays at the newest message while the rest arrives", async ({ page, sessionsDir }, testInfo) => {
  const { entries, ids } = longSession();
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "bottom"), entries);
  await open(page, id);
  await expect.poll(() => shownIds(page)).toEqual(ids.slice(-50));
  await expect(page.locator(".info-item", { hasText: "Messages:" })).toContainText("74 user");
  await expect(page.locator(`#entry-${ids.at(-1)}`)).toBeInViewport();
});

test("the outline says that it is loading, and an error is tried again", async ({ page, sessionsDir }, testInfo) => {
  const { entries } = longSession();
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "outline"), entries);
  const outline = await hold(page, isOutline, "failure");
  await open(page, id);
  await outline.arrived;
  await openSessionOutline(page);
  await expect(page.locator(".outline-loading")).toBeVisible();
  await outline.release();
  await expect(page.locator("#tree-status")).toContainText("/ 150 entries");
  await expect(page.locator(".outline-loading")).toHaveCount(0);
});

test("answers that arrive while the rest loads are neither lost nor doubled", async ({ page, sessionsDir }, testInfo) => {
  const { entries, ids, lastId } = longSession();
  const name = uniqueSessionName(testInfo, "live");
  const id = writeIdleSession(sessionsDir, name, entries);
  const tail = await hold(page, isTail);
  const outline = await hold(page, isOutline);
  await open(page, id);
  await tail.arrived;

  const first = assistantTextEntry(lastId(), "Answer during the tail.");
  appendEntry(sessionsDir, name, first.entry);
  await expect(messages(page)).toContainText("Answer during the tail.");
  await tail.release();
  await expect.poll(() => shownIds(page)).toEqual([...ids.slice(-50), first.id]);

  await outline.arrived;
  const second = assistantTextEntry(first.id, "Answer during the outline.");
  appendEntry(sessionsDir, name, second.entry);
  await expect(messages(page)).toContainText("Answer during the outline.");
  await outline.release();

  await openSessionOutline(page);
  await expect(page.locator("#tree-status")).toContainText("/ 152 entries");
  const all = [...ids.slice(-50), first.id, second.id];
  expect(await shownIds(page)).toEqual(all);
  // The outline builds its rows in pieces; the line below it tells how many there will be.
  const rows = page.locator("#tree-container .tree-node");
  const rowCount = parseInt(await page.locator("#tree-status").innerText(), 10);
  expect(rowCount).toBeGreaterThanOrEqual(ids.length + 2);
  await expect(rows).toHaveCount(rowCount);
  const inOutline = await rows.evaluateAll((nodes) => nodes.map((node) => (node as HTMLElement).dataset.id));
  expect(inOutline.filter((entryId) => entryId && ids.concat(all).includes(entryId))).toEqual([
    ...ids,
    first.id,
    second.id,
  ]);

  await page.reload();
  await expect.poll(() => shownIds(page)).toEqual(all.slice(-50));
});

test("a file that is replaced while the rest loads shows only the new messages", async ({ page, sessionsDir }, testInfo) => {
  const { entries } = longSession();
  const name = uniqueSessionName(testInfo, "replaced");
  const id = writeIdleSession(sessionsDir, name, entries);
  const tail = await hold(page, isTail, "request");
  await open(page, id);
  await tail.arrived;
  const other = longSession(110);
  const file = join(sessionsDir, "--home-user-demo-project--", name);
  writeFileSync(file, other.entries.map((entry) => JSON.stringify(entry)).join("\n") + "\n");
  await tail.release();
  // Everything of the new file that the chat shows, and nothing of the old one.
  const isShown = ({ type }: { type: string }) => type === "message" || type === "model_change";
  const shown = (other.entries as { type: string; id: string }[]).filter(isShown);
  await expect.poll(() => shownIds(page)).toEqual(shown.map((entry) => entry.id));
});

test("links to old messages, other branches, compactions and labels work", async ({ page, sessionsDir }, testInfo) => {
  const { entries, ids } = longSession();
  const summary = { type: "compaction", id: "compacted", parentId: ids.at(-1), timestamp: new Date().toISOString(), summary: "What was done so far.", firstKeptEntryId: ids[140], tokensBefore: 1000 };
  const label = { type: "label", id: "label-old", parentId: "compacted", timestamp: new Date().toISOString(), targetId: ids[7], label: "Old checkpoint" };
  const branch = assistantTextEntry(ids[10], "An answer on another branch.");
  const last = assistantTextEntry("compacted", "After the compaction.");
  // The branch is an old one: its line is near the start of the file.
  entries.splice(5 + 11, 0, branch.entry);
  entries.push(summary, label, last.entry);
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "links"), entries);

  await open(page, id, `&leafId=${last.id}&targetId=${ids[3]}`);
  await expect(page.locator(`#entry-${ids[3]}`)).toBeInViewport();
  await expect(messages(page)).toContainText("After the compaction.");
  await expect(page.locator("#entry-compacted")).toBeAttached();
  await expect(messages(page)).not.toContainText("An answer on another branch.");

  await open(page, id, `&leafId=${branch.id}`);
  await expect(messages(page)).toContainText("An answer on another branch.");
  expect(await shownIds(page)).toEqual(expect.arrayContaining([ids[0], ids[10], branch.id]));
  await expect(messages(page)).not.toContainText("Message 11.");

  await open(page, id);
  await expect(messages(page)).toContainText("After the compaction.");
  await openSessionOutline(page);
  await expect(page.locator("#tree-container .tree-label", { hasText: "[Old checkpoint]" })).toHaveCount(1);
});

test("a note on a message that loads later is marked", async ({ page, sessionsDir }, testInfo) => {
  const { entries, ids } = longSession();
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "note"), entries);
  const note = {
    id: `note-${id}`,
    anchorId: `entry-${ids[97]}`,
    startOffset: 0,
    endOffset: 11,
    kind: "comment",
    text: "Look here",
    original: "Message 97.",
    source: "",
  };
  const saved = await page.request.post(`/api/annotations?session=${encodeURIComponent(id)}`, { data: note });
  expect(saved.ok()).toBe(true);
  const tail = await hold(page, isTail);
  await open(page, id);
  await tail.arrived;
  await expect(page.locator(`#entry-${ids[97]}`)).toHaveCount(0);
  await tail.release();
  await expect(page.locator(`#entry-${ids[97]} mark[data-annotation-id]`)).toHaveText("Message 97.");
});

test("a link to a message near the end, but not the newest, stays there", async ({ page, sessionsDir }, testInfo) => {
  const { entries, ids } = longSession();
  // Another answer to message 130; the conversation went on from the first one.
  const branch = assistantTextEntry(ids[130], "An answer on another branch.");
  entries.splice(entries.length - 5, 0, branch.entry);
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "near-end"), entries);

  for (const { query, leaf, path } of [
    { query: `&leafId=${ids[130]}&targetId=${ids[130]}`, leaf: ids[130], path: ids.slice(0, 131) },
    { query: `&leafId=${ids[130]}`, leaf: ids[130], path: ids.slice(0, 131) },
    { query: `&leafId=${branch.id}&targetId=${branch.id}`, leaf: branch.id, path: [...ids.slice(0, 131), branch.id] },
  ]) {
    const tail = await hold(page, (request) => isTail(request) && param(request, "id") === id);
    await open(page, id, query);
    await tail.arrived;
    const linked = page.locator(`#entry-${leaf}`);
    await expect(linked).toBeInViewport();
    const opened = await shownIds(page);
    expect(opened).toEqual(path.slice(-opened.length));
    await tail.release();
    await expect.poll(async () => (await shownIds(page)).length).toBe(opened.length + 10);
    await expect(page.locator(".info-item", { hasText: "Messages:" })).toContainText("74 user");
    expect(await shownIds(page)).toEqual(path.slice(-opened.length - 10));
    await expect(linked).toBeInViewport();
  }
});

test("pictures of results load after the page, those of the user are there", async ({ page, sessionsDir }, testInfo) => {
  const session = longSession(10);
  const image = { type: "image", mimeType: "image/png", data: PNG };
  const mine = session.user("Look at this.");
  const own = session.entries.at(-1) as { message: { content: unknown[] } };
  own.message.content.push(image);
  const read = call("read", { path: "docs/dot.png" });
  session.assistant([read]);
  const result = session.result(read, [text("Read image file"), image]);
  const name = uniqueSessionName(testInfo, "pictures");
  const id = writeIdleSession(sessionsDir, name, session.entries);

  // It shows at the end of the turn too, so it is asked for at once.
  const picture = await hold(page, (request) => param(request, "count") === "1");
  await open(page, id);
  const width = (selector: string) =>
    page.locator(selector).evaluate((element: HTMLImageElement) => element.naturalWidth);
  await expect.poll(() => width(`#entry-${mine} img`)).toBe(640);
  await openSteps(page);
  await toggle(steps(page).first()).click();
  await picture.arrived;
  const shown = page.locator(`[data-anchor-id="entry-${result}"] img`);
  // The empty place is as large as the picture, so that nothing moves.
  const size = () => shown.evaluate((element) => [element.clientWidth, element.clientHeight]);
  const before = await size();
  expect(before[1]).toBeGreaterThan(50);
  await picture.release();
  await expect(shown).toHaveAttribute("src", /^data:image\/png;base64,/);
  expect(await size()).toEqual(before);

  // The download is the stored file, with every picture.
  const raw = await page.request.get(`/api/session/raw?id=${encodeURIComponent(id)}`);
  expect(await raw.text()).toBe(readFileSync(join(sessionsDir, "--home-user-demo-project--", name), "utf8"));
});
