import { readFileSync } from "node:fs";
import { join } from "node:path";
import { REPO_ROOT } from "../lib/paths";
import { test, expect } from "../lib/test";

// draft-db.js alone in a real browser, for the order of its writes. What the page does
// with it is in drafts.spec.ts and stopped-text-once.spec.ts.

const SOURCE = readFileSync(join(REPO_ROOT, "web/src/components/session/chat/draft-db.js"), "utf8");
const ORIGIN = "http://draft-db.test";

// Serving the module needs it on WebKit.
test.use({ serviceWorkers: "block" });

const cases = [
  { name: "a newer text", newer: "text", refused: 99, end: { own: "taken over and more" }, image: false },
  { name: "a newer text whose image fits after all", newer: "text", refused: 1, end: { own: "taken over and more" }, image: true },
  { name: "a newer write that sends the text", newer: "send", refused: 99, end: { sent: "taken over" }, image: false },
];

for (const { name, newer, refused, end, image } of cases) {
  test(`a repeated write leaves the text on the device beside ${name}`, async ({ page }) => {
    await page.route(`${ORIGIN}/**`, (route) =>
      new URL(route.request().url()).pathname === "/draft-db.js"
        ? route.fulfill({ contentType: "text/javascript", body: SOURCE })
        : route.fulfill({ contentType: "text/html", body: "<p>empty</p>" }),
    );
    await page.goto(ORIGIN);
    const result = await page.evaluate(
      async ({ newer, refused }) => {
        const path = "/draft-db.js";
        const db = await import(path);
        const [old, own, sent] = ["old", "own", "sent"].map((id) => ["", "session", id]);
        const draft = (text: string, copies: string[] = []) => ({ text, copies, savedAt: Date.now() });
        const images = [{ name: "a.png", type: "image/png", lastModified: 1, bytes: new ArrayBuffer(8) }];
        await db.writeDrafts([{ key: old, draft: draft("taken over"), images }]);

        // The texts on the device after each step that was committed.
        const texts: Record<string, string> = { old: "taken over" };
        const steps: Record<string, string>[] = [];
        const changesOf = new WeakMap<IDBTransaction, [string, string | null][]>();
        const { transaction } = IDBDatabase.prototype;
        IDBDatabase.prototype.transaction = function (this: IDBDatabase, ...args: unknown[]) {
          const begun = (transaction as (...args: unknown[]) => IDBTransaction).apply(this, args);
          const changes: [string, string | null][] = [];
          changesOf.set(begun, changes);
          begun.addEventListener("complete", () => {
            if (!changes.length) return;
            for (const [key, text] of changes) {
              if (text === null) delete texts[key];
              else texts[key] = text;
            }
            steps.push({ ...texts });
          });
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

        // A new window takes the draft over, and the user goes on before that is saved.
        const takeOver = db.writeDrafts([
          { key: old },
          { key: own, draft: draft("taken over", ["copy"]), images },
        ]);
        const next = db.writeDrafts(
          newer === "send"
            ? [{ key: sent, draft: draft("taken over"), images }, { key: own }]
            : [{ key: own, draft: draft("taken over and more", ["copy"]), images }],
        );
        await Promise.all([takeOver, next]);
        const stored = await db.readDraft(newer === "send" ? sent : own);
        return { steps, copies: stored.draft.copies, images: stored.images.length };
      },
      { newer, refused },
    );
    expect(result.steps.filter((texts) => !Object.keys(texts).length)).toEqual([]);
    expect(result.steps.at(-1)).toEqual(end);
    expect(result.images).toBe(image ? 1 : 0);
    // A name says that the image is here too.
    expect(result.copies).toEqual(image ? ["copy"] : []);
  });
}
