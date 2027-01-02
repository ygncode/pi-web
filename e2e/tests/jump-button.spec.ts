import type { Page } from "@playwright/test";
import { appendEntry, assistantTextEntry, buildSession, realWorkingDir, writeIdleSession } from "../lib/sessions";
import {
  collapseScratchpad,
  expect,
  isMobileLayout,
  openCommandMenu,
  testWithOwnServer as test,
} from "../lib/test";

// The button that jumps to the newest message belongs to the chat: centred over it, and
// covered by whatever covers it.

test.use({ serviceWorkers: "block" });

let id: string;
let newestId: string;

test.beforeEach(async ({ page, ownServer }) => {
  const post = async (path: string, body: unknown) => {
    const answer = await fetch(`${ownServer.baseURL}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: ownServer.baseURL },
      body: JSON.stringify(body),
    });
    expect(answer.ok, path).toBe(true);
  };
  await post("/api/settings", { settings: { "pi-web:v1:greetings:enabled": "false" } });
  await post("/api/swarm-rules", { limits: { running: 0, memoryGB: 0, diskGB: 0, load: 0 } });
  const cwd = realWorkingDir();
  const { entries, lastId } = buildSession({ cwd });
  const tall = Array.from({ length: 80 }, (_, i) => `Filler line ${i}.`).join("\n\n");
  const newest = assistantTextEntry(lastId, tall);
  newestId = newest.id;
  entries.push(newest.entry);
  id = writeIdleSession(ownServer.sessionsDir, "lead.jsonl", entries);
  // Its pi starts a session, so that there is a swarm to show.
  const body = JSON.stringify({ path: cwd });
  await post(`/api/bash?id=${id}`, {
    id: "start",
    command: `curl -s -H 'Content-Type: application/json' -d '${body}' ${ownServer.baseURL}/api/new-session`,
  });
  await collapseScratchpad(page);
});

const button = (page: Page) => page.locator(".follow-button.visible");

async function openScrolledUp(page: Page) {
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator("#messages")).toContainText("Filler line 79.");
  // Repeated: the page may still be scrolling down to the end by itself.
  await expect(async () => {
    await page.locator("#content").evaluate((el) => (el.scrollTop = el.scrollHeight / 2));
    await expect(button(page)).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 15_000 });
}

/** Where the button is from the middle of the chat, and whether it is what one sees there. */
const look = (page: Page) =>
  page.evaluate(() => {
    const shown = document.querySelector(".follow-button")!;
    const box = shown.getBoundingClientRect();
    const column = document.getElementById("content-container")!.getBoundingClientRect();
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    return {
      offMiddle: Math.round(Math.abs(x - column.x - column.width / 2)),
      onTop: shown.contains(document.elementFromPoint(x, y)),
    };
  });

const IN_THE_MIDDLE = { offMiddle: 0, onTop: true };

test("is in the middle of the chat, with any sidebars and above the terminal", async ({ page }) => {
  await openScrolledUp(page);
  await expect.poll(() => look(page)).toEqual(IN_THE_MIDDLE);
  test.skip(await isMobileLayout(page), "the sidebars cover the chat there");

  const width = () => page.locator("#content-container").evaluate((el) => el.clientWidth);
  const both = await width();
  await page.locator("#toggle-right-sidebar-btn").click();
  await expect.poll(width).toBeLessThan(both);
  await expect.poll(() => look(page)).toEqual(IN_THE_MIDDLE);
  await page.locator("#tree-toggle").click();
  await expect(page.locator("#sidebar")).toBeHidden();
  await expect.poll(() => look(page)).toEqual(IN_THE_MIDDLE);

  await page.locator("#toggle-terminal-btn").click();
  await expect(page.locator(".terminal-screen")).toHaveAttribute("data-terminal-state", "open");
  await expect.poll(() => look(page)).toEqual(IN_THE_MIDDLE);
  const composer = (await page.locator("#pi-chat-composer").boundingBox())!;
  const box = (await button(page).boundingBox())!;
  expect(Math.abs(composer.y - box.y - box.height - 16)).toBeLessThanOrEqual(1);

  await page.locator(".terminal-bar").getByRole("button", { name: "Full size" }).click();
  await expect.poll(async () => (await look(page)).onTop).toBe(false);
});

const COVERS: Record<string, { open: (page: Page) => Promise<unknown>; cover: string; phoneOnly?: boolean }> = {
  "the swarm picture": {
    open: (page) => page.getByRole("button", { name: "Show the swarm as a picture" }).click(),
    cover: ".swarm-flow",
  },
  "the left sidebar": {
    open: (page) => page.locator("#tree-toggle").dispatchEvent("click"),
    cover: "#sidebar.open",
    phoneOnly: true,
  },
  "the right sidebar": {
    open: (page) => page.locator("#toggle-right-sidebar-btn").click(),
    cover: ".right-sidebar",
    phoneOnly: true,
  },
  "the models": {
    open: (page) => page.locator("#pi-chat-model-label").click(),
    cover: ".pi-chat-model-popup",
  },
  "the slash commands": {
    open: (page) => page.locator("#pi-chat-message").pressSequentially("/"),
    cover: ".pi-chat-slash-popup",
  },
  "the changes": {
    open: (page) => openCommandMenu(page, '[data-action="diff"]'),
    cover: ".diff-sheet-panel",
  },
  "the search": {
    open: (page) => page.keyboard.press("ControlOrMeta+k"),
    cover: ".command-palette-overlay",
  },
};

test("is below what covers the chat", async ({ page }) => {
  test.slow();
  await openScrolledUp(page);
  const isMobile = await isMobileLayout(page);
  for (const [name, { open, cover, phoneOnly }] of Object.entries(COVERS)) {
    if (phoneOnly && !isMobile) continue;
    await test.step(name, async () => {
      await openScrolledUp(page);
      await open(page);
      await expect(page.locator(cover).filter({ visible: true }).first()).toBeVisible();
      await expect.poll(async () => (await look(page)).onTop, { message: name }).toBe(false);
    });
  }
});

test("comes back with the chat after the swarm picture", async ({ page }) => {
  await openScrolledUp(page);
  const toggle = page.getByRole("button", { name: "Show the swarm as a picture" });
  await toggle.click();
  await expect(page.locator(".swarm-flow")).toBeVisible();
  await expect(button(page)).toBeHidden();
  await toggle.click();
  await expect(button(page)).toBeVisible();
  await expect.poll(() => look(page)).toEqual(IN_THE_MIDDLE);
  await button(page).click();
  await expect(page.locator(".follow-button")).toHaveCount(0);
});

test("goes when nothing is left to scroll", async ({ page }) => {
  await openScrolledUp(page);
  const content = page.locator("#content");
  await content.evaluate((el) => (el.scrollTop = 0));
  await expect(button(page)).toBeVisible();
  // As when long outputs are folded. At the top, no scroll event comes with it.
  await content.evaluate((el) => [...el.children].forEach((part) => ((part as HTMLElement).style.display = "none")));
  expect(await content.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThan(80);
  await expect(page.locator(".follow-button")).toHaveCount(0);
});

// Neither moves the chat, so the reader has not gone to the end.
const NOT_TO_THE_END: Record<
  string,
  { above: number; change: (page: Page) => Promise<unknown>; endsNear?: boolean }
> = {
  "the chat is hidden for a moment": {
    above: 1000,
    change: (page) =>
      page.locator("#content").evaluate(async (el) => {
        const frames = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        const top = el.scrollTop;
        el.style.display = "none";
        await frames();
        el.style.display = "";
        el.scrollTop = top;
        await frames();
      }),
  },
  "the message box gets smaller near the end": {
    above: 150,
    change: (page) => page.locator("#e2e-room").evaluate((el) => el.remove()),
    endsNear: true,
  },
};
for (const [name, { above, change, endsNear }] of Object.entries(NOT_TO_THE_END)) {
  test(`the reader is not pulled down when ${name}`, async ({ page, ownServer }) => {
    await openScrolledUp(page);
    await page.locator("#pi-chat-composer").evaluate((el) => {
      const room = document.createElement("div");
      room.id = "e2e-room";
      room.style.height = "100px";
      el.prepend(room);
    });
    const content = page.locator("#content");
    await content.evaluate((el, above) => (el.scrollTop = el.scrollHeight - el.clientHeight - above), above);
    await expect(button(page)).toBeVisible();
    await page.waitForTimeout(300); // the scroll is told
    const top = () => content.evaluate((el) => Math.round(el.scrollTop));
    const before = await top();
    await change(page);
    await page.waitForTimeout(300);
    await expect(button(page)).toBeVisible();
    expect(Math.abs((await top()) - before)).toBeLessThan(3);
    // A whole message that lands is followed from less than 80 px above the end.
    if (endsNear) return;
    const answer = assistantTextEntry(newestId, `Something new. ${"word ".repeat(300)}`);
    appendEntry(ownServer.sessionsDir, "lead.jsonl", answer.entry);
    await expect(page.locator(`#entry-${answer.id}`)).toBeAttached();
    await page.waitForTimeout(700); // longer than a smooth scroll to the end takes
    expect(Math.abs((await top()) - before)).toBeLessThan(3);
    await expect(button(page)).toBeVisible();
  });
}

test("a notice with a button is above the message box, also with a long draft", async ({ page }) => {
  await openScrolledUp(page);
  await page.evaluate(() => {
    const notice = document.createElement("div");
    notice.className = "toast-notice toast-notice--action visible";
    notice.textContent = "Project hidden";
    document.body.append(notice);
  });
  const gap = async () => {
    const notice = (await page.locator(".toast-notice--action").boundingBox())!;
    return (await page.locator("#pi-chat-composer").boundingBox())!.y - notice.y - notice.height;
  };
  await expect.poll(gap).toBeGreaterThan(0);
  const height = () => page.locator("#pi-chat-composer").evaluate((el) => el.clientHeight);
  const atRest = await height();
  await page.locator("#pi-chat-message").fill(Array(30).fill("line").join("\n"));
  await expect.poll(height).toBeGreaterThan(atRest);
  await expect.poll(gap).toBeGreaterThan(0);
});
