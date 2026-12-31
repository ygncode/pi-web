import { readFileSync } from "node:fs";
import { createServer, request as forward, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import type { Locator, Page, Request } from "@playwright/test";
import { test as base, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import { pressStop, receivedByPi, releaseRun } from "../lib/chat";
import { lowDensityInWebKit } from "../lib/density";
import { hold } from "../lib/hold";
import { killableApp, type KillableApp } from "../lib/killable-app";
import {
  addRemote,
  removeTwoMachines,
  seedSession,
  signIn,
  startTwoMachines,
  type TwoMachines,
} from "../lib/machines";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// Unsent text is kept on the device. Tests with `app` kill the browser itself.

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

/** Passes everything on to `target`; the answer to a message goes to `answerMessage`. */
async function proxyFor(target: string, answerMessage: (answer: ServerResponse) => void) {
  const { hostname, port } = new URL(target);
  const proxy = createServer((incoming, answer) => {
    const isMessage = incoming.method === "POST" && /^\/api\/chat(\/queue)?\?/.test(incoming.url!);
    const { url: path, method, headers } = incoming;
    const outgoing = forward({ hostname, port, path, method, headers }, (reply) => {
      if (isMessage) {
        reply.resume();
        return answerMessage(answer);
      }
      answer.writeHead(reply.statusCode!, reply.headers);
      reply.pipe(answer);
    });
    outgoing.on("error", () => answer.destroy());
    answer.on("close", () => isMessage || outgoing.destroy());
    incoming.pipe(outgoing);
  });
  await new Promise<void>((resolve) => proxy.listen(0, "127.0.0.1", resolve));
  return {
    address: `http://127.0.0.1:${(proxy.address() as AddressInfo).port}`,
    close: () => {
      proxy.closeAllConnections();
      proxy.close();
    },
  };
}

const breakOff = (answer: ServerResponse) => {
  answer.writeHead(202, { "Content-Type": "application/json", "Content-Length": "100" });
  answer.write('{"ok":', () => answer.destroy());
};

const test = base.extend<{ app: KillableApp; newSession: () => string; answerless: string; breaking: string }>({
  app: async ({ playwright, browserName, contextOptions, baseURL }, use) => {
    const app = killableApp(playwright[browserName], {
      ...contextOptions,
      baseURL,
      serviceWorkers: "block",
    });
    await use(app);
    await app.remove();
  },
  // Passes messages on and keeps their answers. Unlike with page.route(), the browser
  // itself breaks the request off when the page goes away.
  answerless: async ({ baseURL }, use) => {
    const proxy = await proxyFor(baseURL!, () => {});
    await use(proxy.address);
    proxy.close();
  },
  // Passes messages on, and breaks the connection in the middle of the answer. Not
  // before it: browsers may then send the request again by themselves.
  breaking: async ({ baseURL }, use) => {
    const proxy = await proxyFor(baseURL!, breakOff);
    await use(proxy.address);
    proxy.close();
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
/** Text of the session file. */
const inFile = (sessionsDir: string, id: string) =>
  readFileSync(join(sessionsDir, "--home-user-demo-project--", id), "utf8");

// hold() needs it on WebKit.
test.use({ serviceWorkers: "block", ...lowDensityInWebKit });

const url = (id: string) => `/session?id=${encodeURIComponent(id)}`;
const draft = (page: Page) => page.locator("#pi-chat-message");
const attachments = (page: Page) => page.locator(".pi-chat-attachment");
const notice = (within: Page | Locator) => within.locator(".pi-chat-draft-notice");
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
          const transaction = opening.result.transaction("drafts");
          // Without this a failed read would look like one that hangs.
          transaction.onabort = () => reject(transaction.error);
          const store = transaction.objectStore("drafts");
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

/** As when the disk is full: a transaction with an image saves nothing at all. */
const leaveNoRoomForImages = (page: Page) =>
  page.addInitScript(() => {
    const { put } = IDBObjectStore.prototype;
    const { commit } = IDBTransaction.prototype;
    const tooLarge = new WeakSet<IDBTransaction>();
    IDBObjectStore.prototype.put = function (...args) {
      const request = put.apply(this, args);
      if (this.name === "images") {
        const { transaction } = this;
        tooLarge.add(transaction);
        // For a transaction that ends by itself, without commit().
        request.addEventListener("success", () => transaction.abort());
      }
      return request;
    };
    IDBTransaction.prototype.commit = function () {
      if (tooLarge.has(this)) this.abort();
      else commit.call(this);
    };
  });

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
    await expect(notice(page)).toContainText("connection was lost");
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

test("a killed app does not offer a message of several lines again", async ({
  app,
  newSession,
  sessionsDir,
}) => {
  const id = newSession();
  let page = await app.open(url(id));
  const chat = await hold(page, isChat, "reply");
  await draft(page).fill("first line\nsecond line");
  await sendButton(page).click();
  await chat.arrived;
  await expect.poll(() => stored(page, id)).toEqual(["first line\nsecond line"]);
  await expect.poll(() => inFile(sessionsDir, id)).toContain("Stub reply: first line");
  await app.kill();

  page = await app.open(url(id));
  await expect(page.locator("#messages")).toContainText("Stub reply: first line");
  await expectNothingComesBack(page, id);
});

for (const { what, text, arrived } of [
  { what: "message", text: "sent on a slow disk", arrived: "Stub reply: sent on a slow disk" },
  { what: "command", text: "!echo slow", arrived: '"role":"bashExecution"' },
]) {
  test(`a killed app with a slow disk does not offer a ${what} as unsent`, async ({
    app,
    newSession,
    sessionsDir,
  }) => {
    const id = newSession();
    let page = await app.open(url(id));
    await draft(page).fill(text);
    await expect.poll(() => stored(page, id)).toEqual([text]);
    // A save that takes half a second; every later one waits for it. If the message goes
    // out meanwhile, it never ends: the app is then killed before the device knows.
    await page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          let isSent = false;
          const { fetch } = window;
          window.fetch = (input, init) => {
            if (/\/api\/(chat|bash)\?/.test(String(input)) && init?.method === "POST") isSent = true;
            return fetch(input, init);
          };
          const opening = indexedDB.open("pi-web-drafts");
          opening.onsuccess = () => {
            const until = performance.now() + 500;
            const store = opening.result
              .transaction(["drafts", "images"], "readwrite")
              .objectStore("drafts");
            const goOn = () => {
              if (isSent || performance.now() < until) store.count().onsuccess = goOn;
            };
            goOn();
            resolve();
          };
        }),
    );
    await sendButton(page).click();
    await expect.poll(() => inFile(sessionsDir, id), { intervals: [10] }).toContain(arrived);
    await app.kill();

    page = await app.open(url(id));
    await expect(page.locator("#messages")).toContainText("slow");
    await expectNothingComesBack(page, id);
  });
}

test.describe("a killed app and text that starts with !", () => {
  const modeBar = (page: Page) => page.locator(".pi-chat-command-mode");
  const isBash = (request: Request) =>
    request.method() === "POST" && new URL(request.url()).pathname === "/api/bash";
  const asMessage = "Sends as a message. It does not run.";
  const mayHaveRun = "This may have run already: check first.";
  const runs = (sessionsDir: string, id: string) =>
    inFile(sessionsDir, id).split('"role":"bashExecution"').length - 1;
  const sendAsMessage = async (page: Page, text: string) => {
    await draft(page).fill(text);
    await modeBar(page).getByRole("button", { name: "Send as message" }).click();
  };

  test("what was typed is a command again", async ({ app, newSession }) => {
    const id = newSession();
    let page = await app.open(url(id));
    await draft(page).fill("!echo typed");
    await expect.poll(() => stored(page, id)).toEqual(["!echo typed"]);
    await app.kill();

    page = await app.open(url(id));
    await expect(draft(page)).toHaveValue("!echo typed");
    await expect(modeBar(page)).toContainText("Runs as a command. pi sees");
    await expect(notice(page)).toHaveCount(0);
  });

  test("a returned message is still a message, also when edited", async ({
    app,
    newSession,
    sessionsDir,
  }) => {
    const id = newSession();
    let page = await app.open(url(id));
    const chat = await hold(page, isChat, "failure");
    await sendAsMessage(page, "!echo said");
    await chat.release();
    await expect(modeBar(page)).toContainText(asMessage);
    await draft(page).fill("!echo said twice");
    await expect.poll(() => stored(page, id)).toEqual(["!echo said twice"]);
    await app.kill();

    page = await app.open(url(id));
    await expect(draft(page)).toHaveValue("!echo said twice");
    await expect(modeBar(page)).toContainText(asMessage);
    await sendButton(page).click();
    await expect(page.locator("#messages")).toContainText("Stub reply: !echo said twice");
    expect(runs(sessionsDir, id)).toBe(0);
  });

  test("a message killed on its way is still a message", async ({ app, newSession }) => {
    const id = newSession();
    let page = await app.open(url(id));
    const chat = await hold(page, isChat, "request");
    await sendAsMessage(page, "!echo on its way");
    await chat.arrived;
    await expect.poll(() => stored(page, id)).toEqual(["!echo on its way"]);
    await app.kill();

    page = await app.open(url(id));
    await expect(draft(page)).toHaveValue("!echo on its way");
    await expect(modeBar(page)).toContainText(asMessage);
    await expect(notice(page)).toContainText("connection was lost");
  });

  test("a command killed on its way comes back with its warning", async ({ app, newSession }) => {
    const id = newSession();
    let page = await app.open(url(id));
    const bash = await hold(page, isBash, "request");
    await draft(page).fill("!echo pushed");
    await sendButton(page).click();
    await bash.arrived;
    await expect.poll(() => stored(page, id)).toEqual(["!echo pushed"]);
    await app.kill();

    page = await app.open(url(id));
    await expect(draft(page)).toHaveValue("!echo pushed");
    await expect(modeBar(page)).toContainText(mayHaveRun);
    await expect(notice(page)).toHaveCount(0);
  });

  test("a command that started does not come back", async ({ app, newSession, sessionsDir }) => {
    const id = newSession();
    let page = await app.open(url(id));
    const bash = await hold(page, isBash, "reply");
    await draft(page).fill("!echo pushed");
    await sendButton(page).click();
    await bash.arrived;
    await expect.poll(() => runs(sessionsDir, id)).toBe(1);
    await app.kill();

    page = await app.open(url(id));
    await expect(page.locator("#messages .user-command")).toHaveCount(1);
    await expectNothingComesBack(page, id);
    expect(runs(sessionsDir, id)).toBe(1);
  });

  test.describe("when the box holds the text before the draft arrives", () => {
    // A browser may do this after a reload.
    const fillBoxOnLoad = (page: Page, text: string) =>
      page.addInitScript((value) => {
        new MutationObserver((_, observer) => {
          const box = document.querySelector<HTMLTextAreaElement>("#pi-chat-message");
          if (!box) return;
          observer.disconnect();
          box.value = value;
        }).observe(document, { childList: true, subtree: true });
      }, text);

    test("a message stays a message", async ({ page, newSession, sessionsDir }) => {
      await collapseScratchpad(page);
      const id = newSession();
      await page.goto(url(id));
      await page.route((address) => address.pathname === "/api/chat", (route) => route.abort());
      await sendAsMessage(page, "!echo lost");
      await expect(modeBar(page)).toContainText(asMessage);
      await expect(notice(page)).toContainText("connection was lost");
      await fillBoxOnLoad(page, "!echo lost");
      await page.reload();
      // Shown only once the draft has arrived.
      await expect(notice(page)).toContainText("connection was lost");
      await expect(draft(page)).toHaveValue("!echo lost");
      await expect(modeBar(page)).toContainText(asMessage);
      await page.unrouteAll();
      await sendButton(page).click();
      await expect(page.locator("#messages")).toContainText("Stub reply: !echo lost");
      expect(runs(sessionsDir, id)).toBe(0);
    });

    test("a command keeps its warning", async ({ page, newSession }) => {
      await collapseScratchpad(page);
      const id = newSession();
      await page.goto(url(id));
      await page.route((address) => address.pathname === "/api/bash", (route) => route.abort());
      await draft(page).fill("!echo pushed");
      await sendButton(page).click();
      await expect(modeBar(page)).toContainText(mayHaveRun);
      await expect(notice(page)).toHaveCount(0);
      await fillBoxOnLoad(page, "!echo pushed");
      await page.reload();
      await expect(modeBar(page)).toContainText(mayHaveRun);
      await expect(draft(page)).toHaveValue("!echo pushed");
    });
  });

  test("the notices about a command, a message and images show together", async ({
    page,
    newSession,
    sessionsDir,
  }) => {
    await collapseScratchpad(page);
    await leaveNoRoomForImages(page);
    const id = newSession();
    await page.goto(url(id));
    await page.route(
      (address) => ["/api/chat", "/api/bash"].includes(address.pathname),
      (route) => route.abort(),
    );
    await draft(page).fill("!echo pushed");
    await sendButton(page).click();
    await expect(modeBar(page)).toContainText(mayHaveRun);
    await modeBar(page).getByRole("button", { name: "Send as message" }).click();
    await expect(notice(page)).toContainText("connection was lost");
    await draft(page).fill("");
    await expect(notice(page)).toHaveCount(0);

    const bash = await hold(page, isBash, "failure");
    await draft(page).fill("!echo again");
    await sendButton(page).click();
    await bash.arrived;
    await page
      .locator("#pi-chat-images")
      .setInputFiles({ name: "dot.png", mimeType: "image/png", buffer: PNG });
    await draft(page).fill("typed meanwhile");
    // The page breaks the held request off: it is lost, and never reaches the server.
    await page.reload();
    await expect(draft(page)).toHaveValue(/!echo again/);
    await expect(draft(page)).toHaveValue(/typed meanwhile/);
    await expect(notice(page)).toContainText(mayHaveRun);
    await expect(notice(page)).toContainText("could not be kept: 1");
    await expect(notice(page)).not.toContainText("connection was lost");
    expect(runs(sessionsDir, id)).toBe(0);
  });

  test("a command whose answer was lost keeps its warning, also beside other text", async ({
    app,
    newSession,
  }) => {
    const id = newSession();
    let page = await app.open(url(id));
    await page.route((address) => address.pathname === "/api/bash", (route) => route.abort());
    await draft(page).fill("!echo pushed");
    await sendButton(page).click();
    await expect(modeBar(page)).toContainText(mayHaveRun);
    await expect.poll(() => stored(page, id)).toEqual(["!echo pushed"]);
    await app.kill();

    page = await app.open(url(id));
    await expect(draft(page)).toHaveValue("!echo pushed");
    await expect(modeBar(page)).toContainText(mayHaveRun);

    // Together with other text it cannot run, so the line above the text is not about it.
    const bash = await hold(page, isBash, "request");
    await sendButton(page).click();
    await bash.arrived;
    await draft(page).fill("typed after it");
    await expect.poll(() => stored(page, id)).toEqual(["!echo pushed", "typed after it"]);
    await app.kill();
    page = await app.open(url(id));
    await expect(draft(page)).toHaveValue(/!echo pushed/);
    await expect(draft(page)).toHaveValue(/typed after it/);
    await expect(notice(page)).toContainText(mayHaveRun);
    await expect(page.locator("#pi-chat-send")).not.toHaveAttribute("aria-label", "Run command");
  });
});

test.describe("in one browser", () => {
  test.beforeEach(({ page }) => collapseScratchpad(page));

  for (const how of ["a reload", "leaving"]) {
    const goAwayAndBack = async (page: Page) => {
      const address = page.url();
      if (how === "a reload") return void (await page.reload());
      await page.goto("about:blank");
      await page.goto(address);
    };

    test(`${how} before the answer does not bring back what arrived`, async ({
      page,
      newSession,
      sessionsDir,
      answerless,
    }) => {
      const id = newSession();
      await page.goto(answerless + url(id));
      await draft(page).fill("only once please");
      await sendButton(page).click();
      await expect.poll(() => inFile(sessionsDir, id)).toContain("Stub reply: only once please");
      await draft(page).fill("typed after it");
      await goAwayAndBack(page);
      await expect(page.locator("#messages")).toContainText("Stub reply: only once please");
      await expect.poll(() => stored(page, id)).toEqual(["typed after it"]);
      await expect(draft(page)).toHaveValue("typed after it");
      await expect(notice(page)).toHaveCount(0);
    });

    test(`${how} before the answer does not bring back what was queued`, async ({
      page,
      newSession,
      sessionsDir,
      answerless,
      baseURL,
    }) => {
      const id = newSession();
      await page.request.post(`${baseURL}/api/chat?id=${id}`, {
        multipart: { message: "long work [[slow:30000]]" },
      });
      await page.goto(answerless + url(id));
      await expect(page.locator("#pi-chat-cancel")).toBeVisible();
      await draft(page).fill("queued once");
      await sendButton(page).click();
      const queued = async () =>
        (await page.request.get(`${baseURL}/api/chat/queue?id=${id}`)).json();
      await expect.poll(async () => (await queued()).items.length).toBe(1);
      await goAwayAndBack(page);
      await expect(page.locator(".pi-queue-item")).toHaveText(/queued once/);
      await expectNothingComesBack(page, id);
      expect(inFile(sessionsDir, id)).not.toContain("queued once");
    });
  }

  const attachImageAndQuote = async (page: Page) => {
    await page
      .locator("#pi-chat-images")
      .setInputFiles({ name: "dot.png", mimeType: "image/png", buffer: PNG });
    await page.evaluate(() =>
      window.dispatchEvent(
        new CustomEvent("pi-chat-attach-text", { detail: { original: "quoted line", note: "" } }),
      ),
    );
    await expect(attachments(page)).toHaveCount(2);
  };
  const breakConnection = (page: Page, path: string) =>
    page.route(
      (address) => address.pathname === path,
      (route) =>
        route.request().method() === "POST" ? route.abort("connectionreset") : route.fallback(),
    );
  const messagesSaying = (sessionsDir: string, id: string, text: string) =>
    inFile(sessionsDir, id)
      .split("\n")
      .filter((line) => line.includes('"role":"user"') && line.includes(text)).length;

  test.describe("sends that wait for a slow disk", () => {
    /** From now on no save ends. A send then waits its full second. */
    const holdSaves = (page: Page) =>
      page.evaluate(
        () =>
          new Promise<void>((resolve) => {
            const opening = indexedDB.open("pi-web-drafts");
            opening.onsuccess = () => {
              const store = opening.result
                .transaction(["drafts", "images"], "readwrite")
                .objectStore("drafts");
              const goOn = () => (store.count().onsuccess = goOn);
              goOn();
              resolve();
            };
          }),
      );
    /** In the page: over Playwright the two clicks could be more than a second apart. */
    const sendAndStop = (page: Page, send: string, stop: string) =>
      page.evaluate(
        async ([sendSelector, stopSelector]) => {
          document.querySelector<HTMLElement>(sendSelector)!.click();
          await new Promise((resolve) => setTimeout(resolve, 100));
          document.querySelector<HTMLElement>(stopSelector)!.click();
        },
        [send, stop],
      );
    const countMessages = (page: Page) => {
      let count = 0;
      page.on("request", (request) => (count += Number(isChat(request))));
      return () => count;
    };

    test("Stop holds the message back and gives the text back", async ({
      page,
      newSession,
      sessionsDir,
    }) => {
      const id = newSession();
      await page.goto(url(id));
      const messages = countMessages(page);
      await draft(page).fill("stopped in time");
      await expect.poll(() => stored(page, id)).toEqual(["stopped in time"]);
      await holdSaves(page);
      await sendAndStop(page, "#pi-chat-send", "#pi-chat-cancel");
      await expect(draft(page)).toHaveValue("stopped in time");
      await expect(page.locator("#pi-chat-status")).toHaveText("idle");
      await expect(page.locator("#chat-pending-user, #chat-preview-stream")).toHaveCount(0);
      await expect(notice(page)).toHaveCount(0);
      // Longer than a send waits at most.
      await page.waitForTimeout(1500);
      expect(messages()).toBe(0);
      expect(inFile(sessionsDir, id)).not.toContain("stopped in time");
    });

    test("Stop in the btw window does the same", async ({ page, newSession }) => {
      await page.goto(url(newSession()));
      test.skip(await isMobileLayout(page), "the btw window is made for desktop layouts");
      await page.locator("#pi-btw-button").click();
      const input = page.locator("#pi-btw-input");
      const send = page.locator("#pi-btw-send");
      await input.fill("asked first");
      await send.click();
      await expect(page.locator("#pi-btw-body")).toContainText("Stub reply: asked first");
      await expect(send).not.toHaveClass(/cancel/);
      const messages = countMessages(page);
      await input.fill("stopped in time");
      await holdSaves(page);
      await sendAndStop(page, "#pi-btw-send", "#pi-btw-send");
      await expect(input).toHaveValue("stopped in time");
      await page.waitForTimeout(1500);
      expect(messages()).toBe(0);
    });

    test("a command and a message right after it keep their order", async ({
      page,
      newSession,
      sessionsDir,
    }) => {
      const id = newSession();
      await page.goto(url(id));
      const events: string[] = [];
      await page.route(
        (address) => address.pathname === "/api/bash",
        async (route) => {
          events.push("command sent");
          const response = await route.fetch();
          // The message would leave in this time if it did not wait for the answer.
          await new Promise((resolve) => setTimeout(resolve, 200));
          events.push("command answered");
          await route.fulfill({ response });
        },
      );
      page.on("request", (request) => isChat(request) && events.push("message sent"));
      await draft(page).fill("!echo one");
      await holdSaves(page);
      await page.evaluate(() => {
        const box = document.querySelector<HTMLTextAreaElement>("#pi-chat-message")!;
        const send = document.querySelector<HTMLButtonElement>("#pi-chat-send")!;
        send.click();
        box.value = "and then this";
        box.dispatchEvent(new Event("input", { bubbles: true }));
        send.click();
      });
      await expect(page.locator("#messages")).toContainText("Stub reply: and then this");
      expect(events).toEqual(["command sent", "command answered", "message sent"]);
      expect(receivedByPi(sessionsDir, id)).toEqual(["!echo one", "and then this"]);
      await expect.poll(() => inFile(sessionsDir, id)).toContain('"role":"bashExecution"');
    });
  });

  test.describe("two taps on Send", () => {
    const tapTwice = async (page: Page, button: string, hasTouch: boolean, gap: number) => {
      const box = (await page.locator(button).boundingBox())!;
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
      const tap = () => (hasTouch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      await tap();
      await page.waitForTimeout(gap);
      await tap();
    };

    for (const { what, text, arrived } of [
      { what: "a message", text: "only once [[slow:1500]]", arrived: "Stub reply: only once" },
      { what: "a command", text: "!sleep 1; echo ran", arrived: '"role":"bashExecution"' },
    ]) {
      test(`send ${what} once and do not stop it`, async ({
        page,
        newSession,
        sessionsDir,
        hasTouch,
      }) => {
        const id = newSession();
        await page.goto(url(id));
        const stops: string[] = [];
        page.on("request", (request) => {
          if (request.url().includes("/api/chat/cancel")) stops.push(request.url());
        });
        await draft(page).fill(text);
        await tapTwice(page, "#pi-chat-send", hasTouch, 60);
        await expect.poll(() => inFile(sessionsDir, id)).toContain(arrived);
        await expect(page.locator("#pi-chat-status")).toHaveText("idle");
        expect(stops).toEqual([]);
        expect(inFile(sessionsDir, id).split(arrived)).toHaveLength(2);
        expect(inFile(sessionsDir, id)).not.toContain('"cancelled":true');
        await expectNothingComesBack(page, id);
      });
    }

    test("do the same in the btw window", async ({ page, newSession, hasTouch }) => {
      await page.goto(url(newSession()));
      test.skip(await isMobileLayout(page), "the btw window is made for desktop layouts");
      await page.locator("#pi-btw-button").click();
      await page.locator("#pi-btw-input").fill("only once [[slow:1500]]");
      await tapTwice(page, "#pi-btw-send", hasTouch, 100);
      await expect(page.locator("#pi-btw-body")).toContainText("Stub reply: only once");
      await expect(page.locator("#pi-btw-input")).toHaveValue("");
    });

    test("a Stop that is meant works right after that moment, and by keyboard at once", async ({
      page,
      newSession,
      sessionsDir,
    }) => {
      const id = newSession();
      await page.goto(url(id));
      const stop = page.locator("#pi-chat-cancel");
      await draft(page).fill("stop this [[slow:30000]]");
      await sendButton(page).click();
      await expect(stop).toBeVisible();
      // Before pi has it, Stop puts it back into the box instead.
      await expect.poll(() => receivedByPi(sessionsDir, id)).toHaveLength(1);
      await page.waitForTimeout(400);
      await stop.click();
      await expect(page.locator("#pi-chat-status")).toHaveText("idle");
      expect(inFile(sessionsDir, id)).toContain("stop this");

      await draft(page).fill("and this [[slow:30000]]");
      const answered = page.waitForResponse((response) => isChat(response.request()));
      await sendButton(page).click();
      await answered;
      // Under 400 ms after the click on most runs; a held-back one would never stop it.
      await stop.press("Enter");
      await expect(page.locator("#pi-chat-status")).toHaveText("idle");
      await expect.poll(() => inFile(sessionsDir, id)).toContain("and this");
    });
  });

  test("Stop gives back a message that pi had not used yet, once", async ({
    page,
    newSession,
    sessionsDir,
    baseURL,
  }) => {
    const id = newSession();
    await page.request.post(`${baseURL}/api/chat?id=${id}`, {
      multipart: { message: "long work [[tools:1:held]]" },
    });
    await page.goto(url(id));
    await expect.poll(() => inFile(sessionsDir, id)).toContain("npm run step-1");
    await expect(page.locator("#messages")).toContainText("long work");
    await page
      .locator("#pi-chat-images")
      .setInputFiles({ name: "dot.png", mimeType: "image/png", buffer: PNG });
    await draft(page).fill("for the response\nin two lines");
    const answered = page.waitForResponse((response) => isChat(response.request()));
    await draft(page).press("ControlOrMeta+Enter");
    await answered;
    await expect(page.locator(".pi-queue-item--steer")).toHaveCount(1);
    await pressStop(page);
    await expect(draft(page)).toHaveValue("for the response\nin two lines");
    await expect(attachments(page)).toHaveCount(1);
    await expect(notice(page)).toHaveCount(0);
    await expect(page.locator(".pi-queue-item")).toHaveCount(0);
    await expect.poll(() => queued(page, baseURL!, id)).toEqual([]);
    expect(inFile(sessionsDir, id)).not.toContain("for the response");

    await page.reload();
    await expect(draft(page)).toHaveValue("for the response\nin two lines");
    await expect(page.locator("#pi-chat-status")).toHaveText("idle");
    await sendButton(page).click();
    await expect(page.locator("#messages")).toContainText("Stub reply: for the response");
    expect(messagesSaying(sessionsDir, id, "for the response")).toBe(1);
  });

  const queued = async (page: Page, baseURL: string, id: string): Promise<string[]> => {
    const answer = await page.request.get(`${baseURL}/api/chat/queue?id=${id}`);
    return (await answer.json()).items.map((item: { message: string }) => item.message);
  };
  /**
   * Stop reaches the server; its answer never reaches the page. Returns a function that
   * waits until the server has answered.
   */
  const loseStopAnswer = async (page: Page) => {
    let markAnswered = () => {};
    const isAnswered = new Promise<void>((resolve) => (markAnswered = resolve));
    await page.route(
      (address) => address.pathname === "/api/chat/cancel",
      async (route) => {
        await route.fetch();
        markAnswered();
        await route.abort("connectionreset");
      },
    );
    return () => isAnswered;
  };

  for (const reloads of [false, true]) {
    test(`a lost answer to Stop does not lose the message${reloads ? ", also with a reload" : ""}`, async ({
      page,
      newSession,
      sessionsDir,
      baseURL,
    }) => {
      const id = newSession();
      await page.request.post(`${baseURL}/api/chat?id=${id}`, {
        multipart: { message: "long work [[tools:1:held]]" },
      });
      await page.goto(url(id));
      await expect(page.locator("#messages")).toContainText("long work");
      await draft(page).fill("still precious");
      const answered = page.waitForResponse((response) => isChat(response.request()));
      await draft(page).press("ControlOrMeta+Enter");
      await answered;
      const serverHasStopped = await loseStopAnswer(page);
      await pressStop(page);
      if (reloads) {
        // Sooner, the reload could cut Stop off before it reaches the server.
        await serverHasStopped();
        await page.reload();
      }
      const item = page.locator(".pi-queue-item").filter({ hasText: "still precious" });
      await expect(item).toContainText("Stopped");
      await expect(draft(page)).toHaveValue("");

      // It does not leave by itself, also not behind another message.
      await draft(page).fill("next one");
      await sendButton(page).click();
      await expect(page.locator("#messages")).toContainText("Stub reply: next one");
      expect(messagesSaying(sessionsDir, id, "still precious")).toBe(0);
      expect(await queued(page, baseURL!, id)).toEqual(["still precious"]);
      await item.locator(".pi-queue-item-send").click();
      await expect(page.locator("#messages")).toContainText("Stub reply: still precious");
      expect(messagesSaying(sessionsDir, id, "still precious")).toBe(1);
      expect(await queued(page, baseURL!, id)).toEqual([]);
    });
  }

  test("Stop shows a message that pi is slow to take with a warning, and pi never runs it", async ({
    page,
    newSession,
    sessionsDir,
    baseURL,
  }) => {
    const id = newSession();
    await page.request.post(`${baseURL}/api/chat?id=${id}`, {
      multipart: { message: "long work [[tools:1:held]]" },
    });
    await page.goto(url(id));
    await expect.poll(() => inFile(sessionsDir, id)).toContain("npm run step-1");
    await page.request.post(`${baseURL}/api/chat?id=${id}`, {
      multipart: { message: "slow one [[prepare:6000]]" },
    });
    await pressStop(page);
    const row = page.locator(".pi-queue-item");
    await expect(row).toContainText("slow one");
    await expect(row.locator(".pi-queue-item-warning")).toBeVisible();
    await expect(page.locator("#pi-chat-status")).toHaveText("idle");
    await draft(page).fill("newer one");
    await sendButton(page).click();
    await expect(page.locator("#messages")).toContainText("Stub reply: newer one");
    // pi has started it by now and pi-web has stopped it, so it is in the session instead.
    await expect(row).toHaveCount(0, { timeout: 10_000 });
    expect(messagesSaying(sessionsDir, id, "slow one")).toBe(1);
    await expect(page.locator("#pi-chat-status")).toHaveText("idle");
    await draft(page).fill("last one");
    await sendButton(page).click();
    await expect(page.locator("#messages")).toContainText("Stub reply: last one");
    await expect(page.locator("#messages")).not.toContainText("Stub reply: slow one");
    expect(messagesSaying(sessionsDir, id, "slow one")).toBe(1);
  });

  test("a lost answer to Stop in the btw window does not lose the message", async ({
    page,
    newSession,
    baseURL,
  }) => {
    const id = newSession();
    await page.goto(url(id));
    test.skip(await isMobileLayout(page), "the btw window is made for desktop layouts");
    await page.locator("#pi-btw-button").click();
    const input = page.locator("#pi-btw-input");
    await input.fill("long work [[tools:1:held]]");
    await page.locator("#pi-btw-send").press("Enter");
    await expect(page.locator("#pi-btw-body")).toContainText("npm run step-1");
    const { sessionId } = await (
      await page.request.get(`${baseURL}/api/btw?parent=${id}`)
    ).json();
    for (const message of ["still precious", "and this after it"]) {
      await page.request.post(`${baseURL}/api/chat?id=${sessionId}`, { multipart: { message } });
    }
    await loseStopAnswer(page);
    await page.locator("#pi-btw-send").press("Enter");
    await expect(input).toHaveValue(/^still precious\s+and this after it$/);
    await expect.poll(() => queued(page, baseURL!, sessionId)).toEqual([]);
    await page.reload();
    await expect(input).toHaveValue(/^still precious\s+and this after it$/);
  });

  test("a connection that breaks does not bring back what arrived", async ({
    page,
    newSession,
    sessionsDir,
    breaking,
  }) => {
    const id = newSession();
    await page.goto(breaking + url(id));
    await attachImageAndQuote(page);
    await draft(page).fill("arrived\nall the same");
    const sending = page.waitForRequest(isChat);
    await sendButton(page).click();
    await sending;
    await expect(page.locator("#messages")).toContainText("Stub reply: > quoted line");
    await expect(page.locator("#pi-chat-status")).toHaveText("idle");
    await expectNothingComesBack(page, id);
    expect(messagesSaying(sessionsDir, id, "arrived")).toBe(1);
  });

  test("a connection that breaks gives back what did not arrive, with a notice", async ({
    page,
    newSession,
    sessionsDir,
  }) => {
    const id = newSession();
    await page.goto(url(id));
    // As after a download: this fires, and the page stays.
    await page.evaluate(() => window.dispatchEvent(new Event("beforeunload")));
    await breakConnection(page, "/api/chat");
    await attachImageAndQuote(page);
    await draft(page).fill("did not get through");
    await sendButton(page).click();
    await expect(notice(page)).toContainText("connection was lost");
    await expect(draft(page)).toHaveValue("did not get through");
    await expect(attachments(page)).toHaveCount(2);
    // What it asks to check must not show the message as sent.
    await expect(page.locator("#chat-pending-user, #chat-preview-stream")).toHaveCount(0);

    await page.reload();
    await expect(draft(page)).toHaveValue("did not get through");
    await expect(attachments(page)).toHaveCount(2);
    await expect(notice(page)).toContainText("connection was lost");

    await page.unrouteAll();
    await sendButton(page).click();
    await expect(notice(page)).toHaveCount(0);
    await expect(page.locator("#messages")).toContainText("Stub reply: > quoted line");
    expect(messagesSaying(sessionsDir, id, "did not get through")).toBe(1);
  });

  test("a refused message comes back without the notice", async ({ page, newSession }) => {
    await page.goto(url(newSession()));
    await page.route(
      (address) => address.pathname === "/api/chat",
      (route) => route.fulfill({ status: 500, json: { error: "no room" } }),
    );
    await draft(page).fill("refused");
    await sendButton(page).click();
    await expect(draft(page)).toHaveValue("refused");
    await expect(notice(page)).toHaveCount(0);
  });

  test("a connection that breaks while queueing", async ({
    page,
    newSession,
    breaking,
    baseURL,
  }) => {
    const id = newSession();
    await page.request.post(`${baseURL}/api/chat?id=${id}`, {
      multipart: { message: "long work [[slow:30000]]" },
    });
    await page.goto(breaking + url(id));
    await expect(page.locator("#pi-chat-cancel")).toBeVisible();
    await draft(page).fill("queued all the same");
    const queueing = page.waitForRequest(
      (request) => request.method() === "POST" && request.url().includes("/api/chat/queue"),
    );
    await sendButton(page).click();
    await queueing;
    await expect(page.locator(".pi-queue-item")).toHaveText(/queued all the same/);
    await expectNothingComesBack(page, id);

    // The run ends once the message is lost. Before that it would be sent, not queued.
    let isLost = false;
    await page.route(
      (address) => address.pathname === "/api/chat/queue",
      (route) => {
        if (route.request().method() !== "POST") return route.fallback();
        isLost = true;
        return route.abort("connectionreset");
      },
    );
    await page.route(
      (address) => address.pathname === "/api/worker-status",
      (route) => (isLost ? route.fulfill({ json: { state: "idle" } }) : route.fallback()),
    );
    await draft(page).fill("not queued");
    await sendButton(page).click();
    await expect(notice(page)).toContainText("connection was lost");
    await expect(draft(page)).toHaveValue("not queued");
  });

  test("a steer that pi holds back during a long tool call", async ({
    page,
    newSession,
    sessionsDir,
    breaking,
    baseURL,
  }) => {
    const id = newSession();
    await page.request.post(`${baseURL}/api/chat?id=${id}`, {
      multipart: { message: "long work [[tools:1:held]]" },
    });
    await page.goto(breaking + url(id));
    await expect(page.locator("#pi-chat-cancel")).toBeVisible();
    await expect.poll(() => inFile(sessionsDir, id)).toContain("npm run step-1");
    // Its message must be on the page: a user message that lands later counts as the steer.
    await expect(page.locator("#messages")).toContainText("long work");
    await draft(page).fill("steer all the same");
    const steering = page.waitForRequest(isChat);
    await draft(page).press("ControlOrMeta+Enter");
    await steering;
    // Found without waiting for the call, which has no end yet.
    await expectNothingComesBack(page, id);
    await expect(page.locator(".pi-queue-item--steer")).toHaveText(/steer all the same/);
    expect(messagesSaying(sessionsDir, id, "steer all the same")).toBe(0);

    releaseRun(id);
    await expect(page.locator("#messages")).toContainText("steer all the same");
    await expect(page.locator(".pi-queue-item--steer")).toHaveCount(0);
    await expectNothingComesBack(page, id);
    expect(messagesSaying(sessionsDir, id, "steer all the same")).toBe(1);
  });

  test("another machine that drops out after it got the message", async ({ page }, testInfo) => {
    const id = "far-away.jsonl";
    let machines: TwoMachines | undefined;
    let proxy: Awaited<ReturnType<typeof proxyFor>> | undefined;
    try {
      const cwd = realWorkingDir();
      machines = await startTwoMachines(`dropped-${testInfo.workerIndex}`, {
        remote: (sessionsDir) => seedSession(sessionsDir, id, cwd, "On the other machine"),
      });
      const { hub, remote } = machines;
      // To the hub this looks like a machine that is gone.
      proxy = await proxyFor(remote.baseURL, (answer) => answer.destroy());
      const machineId = await addRemote({ hub, remote: { ...remote, baseURL: proxy.address } });
      await signIn(page, hub);
      await page.goto(`${hub.baseURL}/m/${machineId}/session?id=${id}`);
      await draft(page).fill("got there");
      const answered = page.waitForResponse((response) => response.url().includes("/api/chat?"));
      await sendButton(page).click();
      expect((await answered).status()).toBe(502);
      await expect(page.locator("#messages")).toContainText("Stub reply: got there");
      await expect(page.locator("#pi-chat-status")).toHaveText("idle");
      await expectNothingComesBack(page, id);

      await breakConnection(page, `/m/${machineId}/api/chat`);
      await draft(page).fill("lost on the way");
      await sendButton(page).click();
      await expect(notice(page)).toContainText("connection was lost");
      await expect(draft(page)).toHaveValue("lost on the way");
    } finally {
      proxy?.close();
      await removeTwoMachines(machines);
    }
  });

  test("a connection that breaks in the btw window", async ({ page, newSession, breaking }) => {
    const id = newSession();
    await page.goto(breaking + url(id));
    test.skip(await isMobileLayout(page), "the btw window is made for desktop layouts");
    await page.locator("#pi-btw-button").click();
    const btw = page.locator(".pi-btw-window");
    const input = page.locator("#pi-btw-input");
    await input.fill("asked and answered");
    await page.locator("#pi-btw-send").click();
    await expect(btw).toContainText("Stub reply: asked and answered");
    await expect.poll(() => stored(page, `btw:${id}`)).toEqual([]);
    await expect(input).toHaveValue("");
    await expect(notice(btw)).toHaveCount(0);

    await breakConnection(page, "/api/chat");
    await expect(page.locator("#pi-btw-send")).not.toHaveClass(/cancel/);
    await input.fill("not asked");
    await page.locator("#pi-btw-send").click();
    await expect(notice(btw)).toContainText("connection was lost");
    await expect(input).toHaveValue("not asked");
    await input.fill("");
    await expect(notice(btw)).toHaveCount(0);
  });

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

  test.describe("an image and a reload before the storage is done", () => {
    const attach = async (page: Page, buffer = PNG) => {
      await page
        .locator("#pi-chat-images")
        .setInputFiles({ name: "dot.png", mimeType: "image/png", buffer });
      await expect(attachments(page)).toHaveCount(1);
    };
    /** On the first page the database never opens. */
    const neverOpen = (page: Page) =>
      page.addInitScript(() => {
        if (sessionStorage.getItem("slow storage seen")) return;
        sessionStorage.setItem("slow storage seen", "1");
        IDBFactory.prototype.open = () => ({}) as IDBOpenDBRequest;
      });
    /** From now on no write of this page ends, so the reload cuts it off. */
    const neverFinish = (page: Page) =>
      page.evaluate(() => {
        IDBTransaction.prototype.commit = function () {
          const store = this.objectStore("drafts");
          const goOn = () => (store.count().onsuccess = goOn);
          goOn();
        };
      });
    const loseMessages = (page: Page) =>
      page.route(
        (address) => address.pathname === "/api/chat",
        (route) => route.abort("connectionreset"),
      );
    const expectImageBack = async (page: Page, id: string, size: number) => {
      await expect(draft(page)).toHaveValue("look at this");
      await expect(attachments(page)).toHaveCount(1);
      await expect(notice(page)).toContainText("connection was lost");
      await expect(notice(page)).not.toContainText("could not be kept");
      const rescued = () =>
        page.evaluate(() => Object.keys(localStorage).filter((key) => key.includes("draft-rescue")));
      await expect.poll(rescued).toEqual([]);
      // The image itself, not only its thumbnail.
      await page.unrouteAll();
      await sendButton(page).click();
      await expect(page.locator("#messages")).toContainText(
        `Stub reply: look at this (images: image/png/${size})`,
      );
      await expect.poll(() => stored(page, id)).toEqual([]);
    };

    test("keeps it when the database had not opened", async ({ page, newSession }) => {
      const id = newSession();
      await neverOpen(page);
      await page.goto(url(id));
      await loseMessages(page);
      await attach(page);
      await draft(page).fill("look at this");
      await sendButton(page).click();
      await expect(notice(page)).toContainText("connection was lost");
      await page.reload();
      await expectImageBack(page, id, PNG.length);
    });

    test("keeps it when text was typed and saved after it", async ({ page, newSession }) => {
      const id = newSession();
      await page.goto(url(id));
      await loseMessages(page);
      await neverFinish(page);
      const saves = () => page.evaluate(() => (window as unknown as { saves: string[] }).saves);
      await page.evaluate(() => {
        const texts: string[] = [];
        Object.assign(window, { saves: texts });
        const { put } = IDBObjectStore.prototype;
        IDBObjectStore.prototype.put = function (value, key) {
          if (this.name === "drafts") texts.push(value.text);
          return put.call(this, value, key);
        };
      });
      await attach(page);
      await expect.poll(saves).toEqual([""]);
      await draft(page).fill("look at this");
      await expect.poll(saves).toEqual(["", "look at this"]);
      await page.reload();
      await expect(draft(page)).toHaveValue("look at this");
      await expect(attachments(page)).toHaveCount(1);
      await expect(notice(page)).toHaveCount(0);
    });

    for (const { what, buffer } of [
      { what: "small", buffer: PNG },
      { what: "too large to rescue", buffer: Buffer.alloc(4 * 1024 * 1024, PNG) },
    ]) {
      test(`keeps one that was saved before the send, ${what}`, async ({ page, newSession }) => {
        const id = newSession();
        await page.goto(url(id));
        await loseMessages(page);
        await attach(page, buffer);
        await draft(page).fill("look at this");
        await expect.poll(() => stored(page, id)).toEqual(["look at this"]);
        await neverFinish(page);
        await sendButton(page).click();
        await expect(notice(page)).toContainText("connection was lost");
        await page.reload();
        await expectImageBack(page, id, buffer.length);
      });
    }

    test("a damaged rescue entry does not keep drafts from being saved", async ({
      page,
      newSession,
    }) => {
      const id = newSession();
      await page.addInitScript(() => {
        if (sessionStorage.getItem("damaged")) return;
        sessionStorage.setItem("damaged", "1");
        localStorage.setItem('pi-web:draft-rescue:["","other","gone"]', "{");
      });
      await page.goto(url(id));
      await draft(page).fill("still saved");
      await expect.poll(() => stored(page, id)).toEqual(["still saved"]);
      await page.reload();
      await expect(draft(page)).toHaveValue("still saved");
    });

    test("does not bring back one that arrived", async ({
      page,
      newSession,
      sessionsDir,
      answerless,
    }) => {
      const id = newSession();
      await neverOpen(page);
      await page.goto(answerless + url(id));
      await attach(page);
      await draft(page).fill("look once");
      await sendButton(page).click();
      await expect.poll(() => inFile(sessionsDir, id)).toContain("Stub reply: look once");
      await page.reload();
      await expect(page.locator("#messages")).toContainText("Stub reply: look once");
      await expectNothingComesBack(page, id);
    });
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
    await leaveNoRoomForImages(page);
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

  const MINUTES_A_DAY = 24 * 60;
  for (const { what, minutesAgo, kept } of [
    {
      what: "drafts older than 30 days",
      minutesAgo: [31 * MINUTES_A_DAY, 29 * MINUTES_A_DAY, 1],
      kept: [29 * MINUTES_A_DAY, 1],
    },
    {
      what: "all but the newest 50 drafts",
      minutesAgo: Array.from({ length: 52 }, (_, i) => i + 1),
      kept: Array.from({ length: 50 }, (_, i) => 50 - i),
    },
  ]) {
    test(`${what} are deleted`, async ({ page, newSession }) => {
      const id = newSession();
      await page.goto(url(id));
      await draft(page).fill("made the database");
      await expect.poll(() => stored(page, id)).toEqual(["made the database"]);
      await draft(page).fill("");
      await expect.poll(() => stored(page, id)).toEqual([]);
      await page.evaluate(
        (ages) =>
          new Promise<void>((resolve) => {
            const opening = indexedDB.open("pi-web-drafts");
            opening.onsuccess = () => {
              const transaction = opening.result.transaction("drafts", "readwrite");
              for (const age of ages) {
                const savedAt = Date.now() - age * 60_000;
                transaction
                  .objectStore("drafts")
                  .put({ text: String(age), textAttachments: [], imageCount: 0, savedAt }, [
                    "",
                    "other",
                    String(age),
                  ]);
              }
              transaction.oncomplete = () => {
                opening.result.close();
                resolve();
              };
            };
          }),
        minutesAgo,
      );
      await page.reload();
      await expect.poll(() => stored(page, "other")).toEqual(kept.map(String));
    });
  }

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

  test("the btw window does not bring back what arrived", async ({
    page,
    newSession,
    answerless,
    baseURL,
  }) => {
    const id = newSession();
    await page.goto(answerless + url(id));
    test.skip(await isMobileLayout(page), "the btw window is made for desktop layouts");
    await page.locator("#pi-btw-button").click();
    await page.locator("#pi-btw-input").fill("asked once");
    await page.locator("#pi-btw-send").click();
    const said = async () => {
      const { sessionId } = await (
        await page.request.get(`${baseURL}/api/btw?parent=${id}`)
      ).json();
      if (!sessionId) return "";
      return (await page.request.get(`${baseURL}/api/session?id=${sessionId}`)).text();
    };
    await expect.poll(said).toContain("Stub reply: asked once");
    await page.reload();
    await expect.poll(() => stored(page, `btw:${id}`)).toEqual([]);
    await expect(page.locator("#pi-btw-input")).toHaveValue("");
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
