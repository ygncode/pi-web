import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page, Request } from "@playwright/test";
import { test as base, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import { hold } from "../lib/hold";
import { killableApp, type KillableApp } from "../lib/killable-app";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// Unsent text is kept on the device. Tests with `app` kill the browser itself.

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

const test = base.extend<{ app: KillableApp; newSession: () => string }>({
  app: async ({ playwright, browserName, contextOptions, baseURL }, use) => {
    const app = killableApp(playwright[browserName], {
      ...contextOptions,
      baseURL,
      serviceWorkers: "block",
    });
    await use(app);
    await app.remove();
  },
  newSession: async ({ sessionsDir }, use, testInfo) => {
    const cwd = realWorkingDir();
    await use(() =>
      writeIdleSession(
        sessionsDir,
        uniqueSessionName(testInfo, "draft"),
        buildSession({ cwd }).entries,
      ),
    );
  },
});
// hold() needs it on WebKit.
test.use({ serviceWorkers: "block" });

const url = (id: string) => `/session?id=${encodeURIComponent(id)}`;
const draft = (page: Page) => page.locator("#pi-chat-message");
const attachments = (page: Page) => page.locator(".pi-chat-attachment");
const notice = (page: Page) => page.locator(".pi-chat-draft-notice");
const sendButton = (page: Page) => page.locator("#pi-chat-send");
const isChat = (request: Request) =>
  request.method() === "POST" && new URL(request.url()).pathname === "/api/chat";

/** Texts on the device for one session, oldest first. */
function stored(page: Page, id: string): Promise<string[]> {
  return page.evaluate(
    (sessionId) =>
      new Promise<string[]>((resolve, reject) => {
        const opening = indexedDB.open("pi-web-drafts");
        // Not made by the app yet. Creating it here would leave the app without stores.
        opening.onupgradeneeded = () => opening.transaction!.abort();
        opening.onerror = () => reject(new Error("the app has no drafts database"));
        opening.onsuccess = () => {
          const store = opening.result.transaction("drafts").objectStore("drafts");
          const keys = store.getAllKeys();
          const values = store.getAll();
          values.onsuccess = () => {
            opening.result.close();
            resolve(
              values.result
                .filter((_, i) => (keys.result[i] as string[])[1] === sessionId)
                .sort((a, b) => a.savedAt - b.savedAt)
                .map(({ text }) => text),
            );
          };
        };
      }),
    id,
  );
}

/** Lets a take-over of older drafts finish, so that "nothing came back" means something. */
async function expectNothingComesBack(page: Page, id: string) {
  await expect(draft(page)).toBeVisible();
  await expect.poll(() => stored(page, id)).toEqual([]);
  await expect(draft(page)).toHaveValue("");
  await expect(attachments(page)).toHaveCount(0);
  await expect(notice(page)).toHaveCount(0);
}

test.describe("a killed app", () => {
  test("has the text, image and quote again, and can send them", async ({
    app,
    newSession,
    sessionsDir,
  }) => {
    const id = newSession();
    let page = await app.open(url(id));
    await page
      .locator("#pi-chat-images")
      .setInputFiles({ name: "dot.png", mimeType: "image/png", buffer: PNG });
    await page.evaluate(() =>
      window.dispatchEvent(
        new CustomEvent("pi-chat-attach-text", { detail: { original: "quoted line", note: "" } }),
      ),
    );
    await draft(page).fill("half a thought");
    await expect.poll(() => stored(page, id)).toEqual(["half a thought"]);
    await app.kill();

    page = await app.open(url(id));
    await expect(draft(page)).toHaveValue("half a thought");
    await expect(attachments(page)).toHaveCount(2);
    await expect(notice(page)).toHaveCount(0);

    await sendButton(page).click();
    await expect
      .poll(() => readFileSync(join(sessionsDir, "--home-user-demo-project--", id), "utf8"))
      .toContain(`half a thought (images: image/png/${PNG.length})`);
    await expect.poll(() => stored(page, id)).toEqual([]);
  });

  test("does not bring back a sent message", async ({ app, newSession }) => {
    const id = newSession();
    let page = await app.open(url(id));
    await draft(page).fill("sent and answered");
    await expect.poll(() => stored(page, id)).toEqual(["sent and answered"]);
    await sendButton(page).click();
    await expect(page.locator("#messages")).toContainText("Stub reply: sent and answered");
    await app.kill();

    page = await app.open(url(id));
    await expect(page.locator("#messages")).toContainText("Stub reply: sent and answered");
    await expectNothingComesBack(page, id);
  });

  test("keeps a message that never left, and says so", async ({ app, newSession }) => {
    const id = newSession();
    let page = await app.open(url(id));
    const chat = await hold(page, isChat, "request");
    await draft(page).fill("never left");
    await sendButton(page).click();
    await chat.arrived;
    await expect(draft(page)).toHaveValue("");
    await expect.poll(() => stored(page, id)).toEqual(["never left"]);
    await app.kill();

    page = await app.open(url(id));
    await expect(draft(page)).toHaveValue("never left");
    await expect(notice(page)).toContainText("closed while sending");
    await expect(page.locator("#messages").getByText("Initial reply.")).toBeInViewport();
    await draft(page).fill("");
    await expect(notice(page)).toHaveCount(0);
  });

  test("does not offer a message again that arrived without its answer", async ({
    app,
    newSession,
    sessionsDir,
  }) => {
    const id = newSession();
    let page = await app.open(url(id));
    const chat = await hold(page, isChat, "reply");
    await draft(page).fill("it did arrive");
    await sendButton(page).click();
    await chat.arrived;
    await expect.poll(() => stored(page, id)).toEqual(["it did arrive"]);
    await expect
      .poll(() => readFileSync(join(sessionsDir, "--home-user-demo-project--", id), "utf8"))
      .toContain("Stub reply: it did arrive");
    await app.kill();

    page = await app.open(url(id));
    await expect(page.locator("#messages")).toContainText("Stub reply: it did arrive");
    await expectNothingComesBack(page, id);
  });
});

test("a killed app does not offer a message again that reached the queue", async ({
  app,
  newSession,
}) => {
  const id = newSession();
  let page = await app.open(url(id));
  await draft(page).fill("long work [[slow:30000]]");
  await sendButton(page).click();
  await expect(page.locator("#pi-chat-cancel")).toBeVisible();
  const queue = await hold(
    page,
    (request) =>
      request.method() === "POST" && new URL(request.url()).pathname === "/api/chat/queue",
  );
  await draft(page).fill("queued and killed");
  await sendButton(page).click();
  await queue.arrived;
  await expect.poll(() => stored(page, id)).toEqual(["queued and killed"]);
  await app.kill();

  page = await app.open(url(id));
  await expect(page.locator(".pi-queue-item")).toHaveText(/queued and killed/);
  await expectNothingComesBack(page, id);
});

test.describe("in one browser", () => {
  test.beforeEach(({ page }) => collapseScratchpad(page));

  test("a reload right after the last key keeps the text", async ({ page, newSession }) => {
    const id = newSession();
    await page.goto(url(id));
    await draft(page).fill("typed and reloaded");
    await page.reload();
    await expect(draft(page)).toHaveValue("typed and reloaded");

    await draft(page).fill("");
    await page.reload();
    await expectNothingComesBack(page, id);
  });

  test("a reload before the storage has opened keeps the text", async ({ page, newSession }) => {
    const id = newSession();
    await page.addInitScript(() => {
      if (sessionStorage.getItem("slow storage seen")) return;
      sessionStorage.setItem("slow storage seen", "1");
      IDBFactory.prototype.open = () => ({}) as IDBOpenDBRequest;
    });
    await page.goto(url(id));
    await draft(page).fill("typed too early");
    await page.reload();
    await expect(draft(page)).toHaveValue("typed too early");
    await expect.poll(() => stored(page, id)).toEqual(["typed too early"]);
    const rescued = () =>
      page.evaluate(() => Object.keys(localStorage).filter((key) => key.includes("draft-rescue")));
    await expect.poll(rescued).toEqual([]);
  });

  test("a queued message does not come back", async ({ page, newSession }) => {
    const id = newSession();
    await page.goto(url(id));
    await draft(page).fill("long work [[slow:30000]]");
    await sendButton(page).click();
    await expect(page.locator("#pi-chat-cancel")).toBeVisible();
    await draft(page).fill("queued one");
    await sendButton(page).click();
    await expect(page.locator(".pi-queue-item")).toHaveText(/queued one/);
    await page.reload();
    await expect(page.locator(".pi-queue-item")).toHaveText(/queued one/);
    await expectNothingComesBack(page, id);
  });

  test("each session has its own text, also after a reload", async ({ page, newSession }) => {
    const [one, two] = [newSession(), newSession()];
    const open = async (id: string) => {
      await page.evaluate((path) => history.pushState({}, "", path), url(id));
      await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-session-id", id);
    };
    await page.goto(url(one));
    await draft(page).fill("for one");
    await open(two);
    await expect(draft(page)).toHaveValue("");
    await draft(page).fill("for two");
    await page.reload();
    await expect(draft(page)).toHaveValue("for two");
    await open(one);
    await expect(draft(page)).toHaveValue("for one");
    await open(two);
    await expect(draft(page)).toHaveValue("for two");
  });

  test("two tabs keep their own text", async ({ page, context, newSession }) => {
    const id = newSession();
    await page.goto(url(id));
    await draft(page).fill("in the first tab");
    await expect.poll(() => stored(page, id)).toEqual(["in the first tab"]);

    const second = await context.newPage();
    await collapseScratchpad(second);
    await second.goto(url(id));
    await draft(second).fill("in the second tab");
    await expect
      .poll(() => stored(second, id))
      .toEqual(["in the first tab", "in the second tab"]);
    await draft(second).fill("");
    await expect.poll(() => stored(second, id)).toEqual(["in the first tab"]);
    await expect(draft(page)).toHaveValue("in the first tab");

    // Its text goes to the next page that opens the session.
    await page.close();
    await second.reload();
    await expect(draft(second)).toHaveValue("in the first tab");
  });

  test("deleting a session deletes its text", async ({ page, newSession }) => {
    const [deleted, other] = [newSession(), newSession()];
    await page.addInitScript(() => localStorage.setItem("pi-web:v1:left-sidebar-tab", "sessions"));
    await page.goto(url(deleted));
    test.skip(await isMobileLayout(page), "the drawer has the same components");
    await draft(page).fill("goes with its session");
    await expect.poll(() => stored(page, deleted)).toEqual(["goes with its session"]);
    await page.goto(url(other));
    const row = page.locator(`#sidebar .sidebar-session-row[href="${url(deleted)}"]`);
    await row.hover();
    await row.locator("xpath=..").locator(".row-menu-button").click();
    await page.getByRole("menuitem", { name: "Delete…" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
    await expect.poll(() => stored(page, deleted)).toEqual([]);
  });

  test("full storage keeps the text and says that the image is gone", async ({ page, newSession }) => {
    const id = newSession();
    await page.addInitScript(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (...args) {
        if (this.name === "images") throw new DOMException("full", "QuotaExceededError");
        return put.apply(this, args);
      };
    });
    await page.goto(url(id));
    await page
      .locator("#pi-chat-images")
      .setInputFiles({ name: "dot.png", mimeType: "image/png", buffer: PNG });
    await draft(page).fill("look at this");
    await expect.poll(() => stored(page, id)).toEqual(["look at this"]);
    await page.reload();
    await expect(draft(page)).toHaveValue("look at this");
    await expect(attachments(page)).toHaveCount(0);
    await expect(notice(page)).toContainText("could not be kept: 1");
  });

  test("old drafts and all but the newest 50 are deleted", async ({ page, newSession }) => {
    const id = newSession();
    await page.goto(url(id));
    await draft(page).fill("made the database");
    await expect.poll(() => stored(page, id)).toEqual(["made the database"]);
    await draft(page).fill("");
    await expect.poll(() => stored(page, id)).toEqual([]);
    await page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          const opening = indexedDB.open("pi-web-drafts");
          opening.onsuccess = () => {
            const transaction = opening.result.transaction("drafts", "readwrite");
            const save = (key: string, minutesAgo: number) =>
              transaction.objectStore("drafts").put(
                { text: key, textAttachments: [], imageCount: 0, savedAt: Date.now() - minutesAgo * 60_000 },
                ["", "other", key],
              );
            save("a month old", 31 * 24 * 60);
            for (let i = 1; i <= 52; i++) save(`draft ${i}`, i);
            transaction.oncomplete = () => {
              opening.result.close();
              resolve();
            };
          };
        }),
    );
    await page.reload();
    const newest = Array.from({ length: 50 }, (_, i) => `draft ${50 - i}`);
    await expect.poll(() => stored(page, "other")).toEqual(newest);
  });

  test("typing and sending work where storage is blocked", async ({ page, newSession }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(() => {
      IDBFactory.prototype.open = () => {
        throw new DOMException("blocked", "SecurityError");
      };
    });
    await page.goto(url(newSession()));
    await draft(page).fill("no storage here");
    await sendButton(page).click();
    await expect(page.locator("#messages")).toContainText("Stub reply: no storage here");
    await expect(draft(page)).toHaveValue("");
    expect(errors).toEqual([]);
  });

  test("the btw window keeps its text", async ({ page, newSession }) => {
    await page.goto(url(newSession()));
    test.skip(await isMobileLayout(page), "the btw window is made for desktop layouts");
    await page.locator("#pi-btw-button").click();
    await page.locator("#pi-btw-input").fill("by the way");
    await page.reload();
    await expect(page.locator("#pi-btw-input")).toHaveValue("by the way");
  });
});
