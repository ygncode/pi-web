import { copyFileSync, mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Page } from "@playwright/test";
import { collapseScratchpad, expect, isMobileLayout, test } from "../lib/test";
import {
  assistantTextEntry,
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeIdleSession,
} from "../lib/sessions";

const media = fileURLToPath(new URL("../fixtures/media", import.meta.url));

// Files outside the folder of the session, as a tool that writes to /tmp leaves them.
let folder: string;
test.beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "pi-web-e2e-files-"));
});
test.afterEach(() => rmSync(folder, { recursive: true, force: true }));

// Playwright's WebKit sometimes draws nothing for seconds after it has started, also in a
// session with text alone. Until it draws, it asks for no picture, and nobody could see one.
const drawn = (page: Page) =>
  page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));

function sessionThatSays(...texts: string[]) {
  const session = buildSession({ cwd: realWorkingDir() });
  let last = session.lastId;
  for (const text of texts) {
    const { id, entry } = assistantTextEntry(last, text);
    session.entries.push(entry as never);
    last = id;
  }
  return session.entries;
}

test("pictures and videos from anywhere show in the chat, and can be paged through", async ({ page, sessionsDir }, info) => {
  for (const name of ["one.png", "two.png", "three.png"]) copyFileSync(join(media, "picture.png"), join(folder, name));
  copyFileSync(join(media, "film.webm"), join(folder, "film.webm"));
  let spied = 0;
  const spy = createServer((_, response) => {
    spied++;
    response.end();
  }).listen(0, "127.0.0.1");
  await new Promise((resolve) => spy.once("listening", resolve));
  const spyAddress = `http://127.0.0.1:${(spy.address() as AddressInfo).port}/pixel.png`;
  try {
    const name = uniqueSessionName(info, "chat-files");
    writeIdleSession(
      sessionsDir,
      name,
      sessionThatSays(
        `Before:\n\n![before](${folder}/one.png)\n\nGone: ![old](${folder}/gone.png) and ![pixel](${spyAddress})\n\n` +
          `I also made \`${folder}/two.png\`, ${folder}/three.png and [the film](${folder}/film.webm).`,
      ),
    );
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    const pictures = page.locator("#messages .zoomable");
    await drawn(page);
    await expect(pictures).toHaveCount(3);
    for (const picture of await pictures.all()) {
      await picture.scrollIntoViewIfNeeded();
      await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(320);
    }
    await expect(page.getByRole("img", { name: "gone.png is no longer there" })).toBeVisible();
    await expect(page.getByRole("link", { name: /^pixel \(127\.0\.0\.1/ })).toBeVisible();

    const video = page.locator("#messages video");
    await video.scrollIntoViewIfNeeded();
    await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.videoWidth)).toBe(160);

    await page.getByRole("button", { name: "Enlarge two.png" }).click();
    const viewer = page.getByRole("dialog", { name: "two.png" });
    await expect(viewer).toBeVisible();
    await expect(viewer.getByText("2 of 3")).toBeVisible();
    await expect(viewer.getByRole("button", { name: "Close" })).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByText("3 of 3")).toBeVisible();
    await page.getByRole("button", { name: "Next picture" }).click();
    await expect(page.getByText("1 of 3")).toBeVisible();
    // The keyboard stays in the enlarged view.
    for (let i = 0; i < 4; i++) await page.keyboard.press("Tab");
    await expect(page.locator("#image-modal :focus")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(page.locator("#image-modal")).toBeHidden();
    await expect(page.getByRole("button", { name: "Enlarge before" })).toBeFocused();
    expect(spied).toBe(0);
  } finally {
    spy.close();
  }
});

test.describe("with answers held back", () => {
  // In Safari the service worker would fetch them past the test.
  test.use({ serviceWorkers: "block" });

  test("pictures keep their place before they arrive, and the chat stays at its end", async ({ page, sessionsDir }, info) => {
    for (const name of ["one.png", "two.png", "three.png"]) copyFileSync(join(media, "picture.png"), join(folder, name));
    // The server cannot tell the size of this one.
    writeFileSync(join(folder, "four.svg"), '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360"/>');
    const name = uniqueSessionName(info, "chat-place");
    writeIdleSession(
      sessionsDir,
      name,
      sessionThatSays(`![one](${folder}/one.png)\n\n![four](${folder}/four.svg)\n\nAlso ${folder}/two.png and ${folder}/three.png.`),
    );
    let release = () => {};
    const released = new Promise<void>((resolve) => (release = resolve));
    await page.route("**/api/shown-file?**", async (route) => {
      await released;
      await route.continue();
    });
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(name)}`);

    const pictures = page.locator("#messages .zoomable");
    const heights = () => pictures.evaluateAll((all) => all.map((img) => Math.round(img.getBoundingClientRect().height)));
    const fromEnd = () =>
      page.locator("#content").evaluate((el) => Math.round(el.scrollHeight - el.scrollTop - el.clientHeight));
    await drawn(page);
    await expect(pictures).toHaveCount(4);
    const before = await heights();
    expect(Math.min(...before)).toBeGreaterThan(100);
    await expect.poll(fromEnd).toBeLessThan(3);

    release();
    await drawn(page);
    await expect
      .poll(() => pictures.evaluateAll((all) => all.map((img) => (img as HTMLImageElement).naturalWidth)))
      .toEqual([320, 480, 320, 320]);
    await expect.poll(async () => (await heights())[1]).toBeGreaterThan(before[1]);
    expect((await heights()).filter((_, index) => index !== 1)).toEqual(before.filter((_, index) => index !== 1));
    await expect.poll(fromEnd).toBeLessThan(3);
  });
});

test("a page pi made runs with the files beside it, in an origin of its own", async ({ page, sessionsDir }, info) => {
  mkdirSync(join(folder, "assets"));
  copyFileSync(join(media, "picture.png"), join(folder, "assets", "p.png"));
  writeFileSync(join(folder, "assets", "style.css"), "h1 { color: rgb(1, 2, 3) }");
  writeFileSync(join(folder, "assets", "part.js"), "export const word = 'module';");
  writeFileSync(join(folder, "data.json"), '{"word":"data"}');
  writeFileSync(
    join(folder, "report.html"),
    `<!doctype html><link rel="stylesheet" href="assets/style.css"><h1>Report</h1><img src="/assets/p.png"><ul></ul>
<script type="module">
  import { word } from './assets/part.js';
  const say = (text) => document.querySelector('ul').append(Object.assign(document.createElement('li'), { textContent: text }));
  say(word);
  say((await (await fetch('data.json')).json()).word);
  try { say(parent.document.title); } catch { say('no parent'); }
  try { say(document.cookie + 'cookie'); } catch { say('no cookie'); }
  say(await fetch('/api/sessions').then((r) => 'read ' + r.status, () => 'no api'));
</script>`,
  );
  writeFileSync(join(folder, "notes.md"), "# Notes\n\n![p](assets/p.png)\n");
  const name = uniqueSessionName(info, "chat-page");
  writeIdleSession(sessionsDir, name, sessionThatSays(`Open ${folder}/report.html or read [the notes](${folder}/notes.md).`));
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(name)}`);

  await page.getByRole("button", { name: /report\.html/ }).click();
  const frame = page.frameLocator("iframe.artifact-preview");
  await expect(frame.locator("li")).toHaveText(["module", "data", "no parent", "no cookie", "no api"]);
  await expect(frame.locator("h1")).toHaveCSS("color", "rgb(1, 2, 3)");
  await expect.poll(() => frame.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(320);

  // Another website that learned the address cannot show the page or read it.
  const address = new URL((await page.locator("iframe.artifact-preview").getAttribute("src"))!, page.url()).href;
  const website = createServer((_, response) =>
    response.writeHead(200, { "content-type": "text/html" }).end(
      `<iframe src="${address}"></iframe><p></p><script>
        fetch(${JSON.stringify(address)}).then((r) => r.text()).then(() => 'read', () => 'refused').then((t) => (document.querySelector('p').textContent = t));
      </script>`,
    ),
  ).listen(0, "127.0.0.1");
  await new Promise((resolve) => website.once("listening", resolve));
  const other = await page.context().newPage();
  const loaded: string[] = [];
  other.on("request", (request) => loaded.push(request.url()));
  try {
    await other.goto(`http://127.0.0.1:${(website.address() as AddressInfo).port}/`);
    await expect(other.locator("p")).toHaveText("refused");
    // A page that shows loads its script. Time for that, if it could.
    await other.waitForTimeout(500);
    expect(loaded.filter((url) => url.includes("part.js"))).toEqual([]);
  } finally {
    await other.close();
    website.close();
  }

  // The text of the chat does not move: a click on it right after would be lost.
  const chatWidth = () => page.locator("#content").evaluate((content) => content.getBoundingClientRect().width);
  const widthBefore = await chatWidth();
  await page.locator('[data-action="toggle-preview"]').click();
  await expect(page.locator(".artifact-source")).toContainText("<h1>Report</h1>");
  await page.evaluate(() =>
    Promise.all(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => {}))),
  );
  expect(await chatWidth()).toBe(widthBefore);

  if (await isMobileLayout(page)) await page.locator("#close-right-sidebar").click();
  await page.getByRole("link", { name: "the notes" }).click();
  await expect(page.locator(".artifact-markdown h1")).toHaveText("Notes");
  await expect
    .poll(() => page.locator(".artifact-markdown img").evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBe(320);
  await expect(page).toHaveURL(/\/session\?id=/);
});

test("what a command made shows at the end of the turn", async ({ page, sessionsDir }, info) => {
  copyFileSync(join(media, "picture.png"), join(folder, "made.png"));
  copyFileSync(join(media, "picture.png"), join(folder, "older.png"));
  utimesSync(join(folder, "older.png"), 1, 1);
  const entries: unknown[] = sessionThatSays("Drawing.");
  const last = entries.at(-1) as { id: string };
  const now = new Date().toISOString();
  entries.push(
    {
      type: "message", id: "made-call", parentId: last.id, timestamp: now,
      message: { role: "assistant", timestamp: Date.now(), content: [{ type: "toolCall", id: "c1", name: "bash", arguments: { command: `cd ${folder} && ./draw` } }] },
    },
    {
      type: "message", id: "made-result", parentId: "made-call", timestamp: now,
      message: { role: "toolResult", toolCallId: "c1", toolName: "bash", isError: false, timestamp: Date.now(), content: [{ type: "text", text: "read older.png\nwrote made.png" }] },
    },
    assistantTextEntry("made-result", "Done.").entry,
  );
  const name = uniqueSessionName(info, "chat-made");
  writeIdleSession(sessionsDir, name, entries);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(name)}`);
  await drawn(page);
  await expect(page.getByRole("button", { name: "Enlarge made.png" })).toBeVisible();
  await expect(page.locator("#messages .zoomable")).toHaveCount(1);
});
