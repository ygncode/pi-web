import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { REPO_ROOT } from "../lib/paths";
import { test, expect } from "../lib/test";

// draft-db.js alone in a real browser, for the order of its writes. What the page does
// with it is in drafts.spec.ts and stopped-text-once.spec.ts.

const SOURCE = readFileSync(join(REPO_ROOT, "web/src/components/session/chat/draft-db.js"), "utf8");
const ORIGIN = "http://draft-db.test";

// Serving the module needs it on WebKit.
test.use({ serviceWorkers: "block" });

type Texts = Record<string, string>;
interface Recording {
  /** What is on the device now, by the last part of its key. */
  texts: Texts;
  /** So many images are refused. */
  refused: number;
  /** The end of each write is told 100 ms late. */
  isToldLate?: boolean;
}
declare global {
  interface Window {
    /** Returns what gives the texts on the device after each step that was committed. */
    recordDrafts: (recording: Recording) => () => Texts[];
  }
}

/** Runs in the page. */
function installRecorder() {
  window.recordDrafts = ({ texts, refused, isToldLate }) => {
    // They run in the order they were made. WebKit can tell their ends in another one.
    const made: { changes: [string, string | null][]; isCommitted: boolean }[] = [];
    const changesOf = new WeakMap<IDBTransaction, [string, string | null][]>();
    const { transaction } = IDBDatabase.prototype;
    IDBDatabase.prototype.transaction = function (this: IDBDatabase, ...args: unknown[]) {
      const begun = (transaction as (...args: unknown[]) => IDBTransaction).apply(this, args);
      const record = { changes: [] as [string, string | null][], isCommitted: false };
      made.push(record);
      changesOf.set(begun, record.changes);
      begun.addEventListener("complete", () => (record.isCommitted = true));
      if (isToldLate) {
        Object.defineProperty(begun, "oncomplete", {
          set: (tell) => begun.addEventListener("complete", () => setTimeout(tell, 100)),
        });
      }
      return begun;
    } as typeof transaction;
    const { put, delete: remove } = IDBObjectStore.prototype;
    IDBObjectStore.prototype.put = function (this: IDBObjectStore, value, key) {
      if (this.name === "images" && refused-- > 0) {
        this.transaction.abort();
        throw new DOMException("full", "QuotaExceededError");
      }
      if (this.name === "drafts") {
        changesOf.get(this.transaction)?.push([(key as string[])[2], value.text]);
      }
      return put.call(this, value, key);
    };
    IDBObjectStore.prototype.delete = function (this: IDBObjectStore, key) {
      if (this.name === "drafts") {
        changesOf.get(this.transaction)?.push([(key as string[])[2], null]);
      }
      return remove.call(this, key);
    };
    return () =>
      made
        .filter(({ changes, isCommitted }) => isCommitted && changes.length)
        .map(({ changes }) => {
          for (const [key, text] of changes) {
            if (text === null) delete texts[key];
            else texts[key] = text;
          }
          return { ...texts };
        });
  };
}

async function open(page: Page) {
  await page.addInitScript(installRecorder);
  await page.route(`${ORIGIN}/**`, (route) =>
    new URL(route.request().url()).pathname === "/draft-db.js"
      ? route.fulfill({ contentType: "text/javascript", body: SOURCE })
      : route.fulfill({ contentType: "text/html", body: "<p>empty</p>" }),
  );
  await page.goto(ORIGIN);
}

const cases = [
  { name: "a newer text", newer: "text", refused: 99, end: { own: "taken over and more" }, image: false },
  { name: "a newer text whose image fits after all", newer: "text", refused: 1, end: { own: "taken over and more" }, image: true },
  { name: "a newer write that sends the text", newer: "send", refused: 99, end: { sent: "taken over" }, image: false },
  { name: "a send and a text typed after it", newer: "send, text", refused: 99, end: { sent: "taken over", own: "next" }, image: false },
];

// Browsers can tell the end of a write after the next one has begun. WebKit sometimes does.
for (const isToldLate of [false, true])
for (const { name, newer, refused, end, image } of cases) {
  test(`a repeated write leaves the text on the device beside ${name}${isToldLate ? ", told late" : ""}`, async ({ page }) => {
    await open(page);
    const result = await page.evaluate(
      async ({ newer, refused, isToldLate }) => {
        const path = "/draft-db.js";
        const db = await import(path);
        const [old, own, sent] = ["old", "own", "sent"].map((id) => ["", "session", id]);
        const draft = (text: string, copies: string[] = []) => ({ text, copies, savedAt: Date.now() });
        const images = [{ name: "a.png", type: "image/png", lastModified: 1, bytes: new ArrayBuffer(8) }];
        await db.writeDrafts([{ key: old, draft: draft("taken over"), images }]);

        const steps = window.recordDrafts({ texts: { old: "taken over" }, refused, isToldLate });

        // A new window takes the draft over, and the user goes on before that is saved.
        const takeOver = db.writeDrafts([
          { key: old },
          { key: own, draft: draft("taken over", ["copy"]), images },
        ]);
        const next =
          newer === "text"
            ? [db.writeDrafts([{ key: own, draft: draft("taken over and more", ["copy"]), images }])]
            : [db.writeDrafts([{ key: sent, draft: draft("taken over"), images }, { key: own }])];
        if (newer === "send, text") next.push(db.writeDrafts([{ key: own, draft: draft("next") }]));
        await Promise.all([takeOver, ...next]);
        const stored = await db.readDraft(newer === "text" ? own : sent);
        return { steps: steps(), copies: stored.draft.copies, images: stored.images.length };
      },
      { newer, refused, isToldLate },
    );
    const isKept = (texts: Record<string, string>) =>
      Object.values(texts).some((text) => text.startsWith("taken over"));
    expect(result.steps.filter((texts) => !isKept(texts))).toEqual([]);
    expect(result.steps.at(-1)).toEqual(end);
    expect(result.images).toBe(image ? 1 : 0);
    // A name says that the image is here too.
    expect(result.copies).toEqual(image ? ["copy"] : []);
  });
}

for (const isToldLate of [false, true]) {
  test(`a text typed after a send that fails does not take the sent one away${isToldLate ? ", told late" : ""}`, async ({ page }) => {
    await open(page);
    const steps = await page.evaluate(async (isToldLate) => {
      const path = "/draft-db.js";
      const db = await import(path);
      const [own, sent] = ["own", "sent"].map((id) => ["", "session", id]);
      const draft = (text: string) => ({ text, copies: [], savedAt: Date.now() });
      const images = [{ name: "a.png", type: "image/png", lastModified: 1, bytes: new ArrayBuffer(8) }];
      await db.writeDrafts([{ key: own, draft: draft("precious"), images }]);
      const steps = window.recordDrafts({ texts: { own: "precious" }, refused: 1, isToldLate });
      const send = db.writeDrafts([{ key: sent, draft: draft("precious"), images }, { key: own }]);
      const typed = db.writeDrafts([{ key: own, draft: draft("next"), images: [] }]);
      await Promise.all([send, typed]);
      const { images: stored } = await db.readDraft(sent);
      return { texts: steps(), images: stored.length };
    }, isToldLate);
    expect(steps.texts.filter((texts) => !Object.values(texts).includes("precious"))).toEqual([]);
    expect(steps.texts.at(-1)).toEqual({ own: "next", sent: "precious" });
    // It is refused only once.
    expect(steps.images).toBe(1);
  });
}

test("a write that waited for the database does not undo a newer one", async ({ page }) => {
  await open(page);
  const result = await page.evaluate(async () => {
    const path = "/draft-db.js";
    const db = await import(path);
    const [own, sent] = ["own", "sent"].map((id) => ["", "session", id]);
    const draft = (text: string) => ({ text, copies: [], savedAt: Date.now() });
    const images = [{ name: "a.png", type: "image/png", lastModified: 1, bytes: new ArrayBuffer(8) }];
    await db.writeDrafts([{ key: own, draft: draft("first") }]);
    const steps = window.recordDrafts({ texts: { own: "first" }, refused: 2 });

    // After two failed writes the database is opened twice. The second answer is held back.
    const { open: openDatabase } = IDBFactory.prototype;
    const asked = [Promise.withResolvers<void>(), Promise.withResolvers<void>()];
    const told = Promise.withResolvers<void>();
    const letGo = Promise.withResolvers<void>();
    let count = 0;
    IDBFactory.prototype.open = function (this: IDBFactory, ...args) {
      const request = openDatabase.apply(this, args);
      const index = count++;
      Object.defineProperty(request, "onsuccess", {
        set: (tell) =>
          request.addEventListener("success", async (event) => {
            if (index === 0) await asked[1].promise;
            if (index === 1) await letGo.promise;
            tell.call(request, event);
            if (index === 0) told.resolve();
          }),
      });
      asked[index]?.resolve();
      return request;
    };
    const failing = ["a", "b"].map((id) =>
      db.writeDrafts([{ key: ["", "other", id], draft: draft(id), images }]),
    );
    await asked[1].promise;
    const waiting = db.writeDrafts([{ key: own, draft: draft("typed") }]);
    await told.promise;
    await db.writeDrafts([{ key: sent, draft: draft("typed") }, { key: own }]);
    letGo.resolve();
    await Promise.all([waiting, ...failing]);
    return { opened: count, own: await db.readDraft(own), last: steps().at(-1) };
  });
  expect(result.opened).toBeGreaterThanOrEqual(2);
  expect(result.own).toBeUndefined();
  expect(result.last).toMatchObject({ sent: "typed" });
});
