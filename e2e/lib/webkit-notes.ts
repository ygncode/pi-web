import { readFileSync, readdirSync } from "node:fs";
import type { Page, TestInfo } from "@playwright/test";

// Temporary, to be removed together with `webkitTrace` in playwright.config.ts: finds out
// why clicks sometimes hang for 20 to 30 seconds in WebKit. Notes what happens to the page,
// and asks a page whose test failed whether it still runs scripts and draws. It only adds
// an attachment to a test that has failed already.

const ANSWER_LIMIT_MS = 2000;

/** The browser's processes: their age, whether they run or sleep, and the CPU time used. */
function browserProcesses() {
  const all = new Map<number, { name: string; parent: number; state: string; cpuMs: number; ageMs: number }>();
  const uptimeMs = Number(readFileSync("/proc/uptime", "utf8").split(" ")[0]) * 1000;
  for (const entry of readdirSync("/proc")) {
    if (!/^\d+$/.test(entry)) continue;
    try {
      const stat = readFileSync(`/proc/${entry}/stat`, "utf8");
      const name = stat.slice(stat.indexOf("(") + 1, stat.lastIndexOf(")"));
      const fields = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
      // Linux counts these in hundredths of a second.
      all.set(Number(entry), {
        name,
        state: fields[0],
        parent: Number(fields[1]),
        cpuMs: (Number(fields[11]) + Number(fields[12])) * 10,
        ageMs: Math.round(uptimeMs - Number(fields[19]) * 10),
      });
    } catch {
      // It has just ended.
    }
  }
  const isOurs = (pid: number): boolean => {
    const parent = all.get(pid)?.parent;
    return !!parent && (parent === process.pid || isOurs(parent));
  };
  return new Map([...all].filter(([pid, { name }]) => /WPE|WebKit|MiniBrowser/.test(name) && isOurs(pid)));
}

async function withinLimit(question: Promise<unknown>): Promise<string> {
  let timer: NodeJS.Timeout | undefined;
  const limit = new Promise<string>((resolve) => {
    timer = setTimeout(() => resolve(`no answer in ${ANSWER_LIMIT_MS} ms`), ANSWER_LIMIT_MS);
  });
  const answer = question.then(String, (error) => `failed: ${String(error.message).split("\n")[0]}`);
  try {
    return await Promise.race([answer, limit]);
  } finally {
    clearTimeout(timer);
  }
}

/** Call the returned function when the test is over, while the page is still open. */
export function noteWebKitTrouble(page: Page, testInfo: TestInfo): () => Promise<void> {
  const start = Date.now();
  const notes: string[] = [];
  const note = (text: string) => notes.push(`${String(Date.now() - start).padStart(6)} ms  ${text}`);
  let isOver = false;
  const noteUnlessOver = (text: string) => {
    if (!isOver) note(text);
  };
  // Without the query: only paths, no ids or tokens.
  const path = () => page.url().replace(/^\w+:\/\/[^/]+/, "").replace(/[?#].*/, "");
  page.on("domcontentloaded", () => noteUnlessOver(`a document was loaded: ${path()}`));
  page.on("framenavigated", (frame) => {
    if (frame === page.mainFrame()) noteUnlessOver(`address: ${path()}`);
  });
  page.on("crash", () => noteUnlessOver("the page CRASHED"));
  page.on("close", () => noteUnlessOver("the page was CLOSED"));
  page.context().on("close", () => noteUnlessOver("the context was CLOSED"));
  const browser = page.context().browser();
  const onDisconnected = () => noteUnlessOver("the browser is GONE");
  browser?.on("disconnected", onDisconnected);

  return async () => {
    browser?.off("disconnected", onDisconnected);
    if (testInfo.status === testInfo.expectedStatus) return;
    try {
      note(`the test ${testInfo.status}`);
      isOver = true;
      const before = browserProcesses();
      const [scripts, drawing] = await Promise.all([
        withinLimit(page.evaluate(() => `yes, ${document.visibilityState}`)),
        withinLimit(
          page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve("yes")))),
        ),
      ]);
      note(`runs scripts: ${scripts}`);
      note(`draws: ${drawing}`);
      for (const [pid, now] of browserProcesses()) {
        const started = Date.now() - start - now.ageMs;
        const used = now.cpuMs - (before.get(pid)?.cpuMs ?? 0);
        note(`process ${pid} ${now.name}: started at ${started} ms, state ${now.state}, ${used} ms CPU while asked`);
        before.delete(pid);
      }
      for (const [pid, { name }] of before) note(`process ${pid} ${name}: ended while asked`);
    } catch (error) {
      note(`the notes themselves failed: ${error}`);
    }
    const body = notes.join("\n");
    await testInfo.attach("webkit-notes", { body, contentType: "text/plain" }).catch(() => {});
  };
}
