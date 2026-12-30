import type { Page } from "@playwright/test";
import { lowDensityInWebKit } from "../lib/density";
import { test, expect, collapseScratchpad } from "../lib/test";
import { killableApp } from "../lib/killable-app";
import {
  addRemote,
  api,
  HUB_TOKEN,
  REMOTE_ID,
  REMOTE_TOKEN,
  removeTwoMachines,
  seedSession,
  signIn,
  startTwoMachines,
  unavailable,
  type TwoMachines,
} from "../lib/machines";
import { launchServer, stopServerAndWait } from "../lib/server";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

test.use(lowDensityInWebKit);

// A fresh start of the app opens "/", which returns to the session last used on
// this device.

test("a killed app opens the session last used", async ({
  playwright,
  browserName,
  contextOptions,
  baseURL,
  sessionsDir,
}, testInfo) => {
  const newSession = () =>
    writeIdleSession(
      sessionsDir,
      uniqueSessionName(testInfo, "reopen"),
      buildSession({ cwd: realWorkingDir() }).entries,
    );
  const older = newSession();
  const newer = newSession();
  const app = killableApp(playwright[browserName], { ...contextOptions, baseURL });
  try {
    let page = await app.open(`/session?id=${newer}`);
    await expect(page.locator("#messages")).toContainText("Initial");
    await page.evaluate((id) => history.pushState({}, "", `/session?id=${id}`), older);
    await expect.poll(() => remembered(page)).toBe(older);
    await app.kill();

    page = await app.open("/");
    await expect(page.locator("#messages")).toContainText("Initial");
    await expect(page).toHaveURL(`${baseURL}/session?id=${older}`);
  } finally {
    await app.remove();
  }
});

/** The session id on the device, read as the next start of the app does. */
function remembered(page: Page): Promise<string | undefined> {
  return page.evaluate(
    () =>
      new Promise<string | undefined>((resolve, reject) => {
        const opening = indexedDB.open("pi-web-last-session");
        opening.onupgradeneeded = () => opening.transaction!.abort();
        opening.onerror = () => reject(new Error("the app has no database"));
        opening.onsuccess = () => {
          const reading = opening.result.transaction("last").objectStore("last").get("last");
          reading.onsuccess = () => {
            opening.result.close();
            resolve(reading.result?.sessionId);
          };
        };
      }),
  );
}

test.describe("with two machines", () => {
  let machines: TwoMachines;
  let cwd: string;

  test.describe.configure({ timeout: 90_000 });
  test.use({ serviceWorkers: "block" });

  test.beforeEach(async ({ page }, testInfo) => {
    cwd = realWorkingDir();
    machines = await startTwoMachines(`reopen-${testInfo.workerIndex}`, {
      hub: (dir) => {
        seedSession(dir, "older.jsonl", cwd, "Older on the hub");
        seedSession(dir, "newest.jsonl", cwd, "Newest on the hub", newestEntries(cwd));
      },
      remote: (dir) => seedSession(dir, "remote.jsonl", cwd, "Written on the remote"),
    });
    await addRemote(machines);
    await signIn(page, machines.hub);
    await collapseScratchpad(page);
  });

  test.afterEach(() => removeTwoMachines(machines));

  function newestEntries(dir: string) {
    const later = new Date(Date.now() + 60_000).toISOString();
    return buildSession({ cwd: dir }).entries.map((entry) => ({ ...entry, timestamp: later }));
  }

  const messages = (page: Page) => page.locator("#messages");

  async function use(page: Page, path: string, text: string) {
    await page.goto(machines.hub.baseURL + path);
    await expect(messages(page)).toContainText(text);
    await expect.poll(() => remembered(page)).toBe(path.split("id=")[1]);
  }

  /** A new window has no history, as an app that starts. Reports each session it showed. */
  async function start(page: Page, path = "/") {
    const app = await page.context().newPage();
    await collapseScratchpad(app);
    const asked: string[] = [];
    app.on("request", (request) => {
      const { pathname, searchParams } = new URL(request.url());
      if (pathname.endsWith("/api/session")) asked.push(searchParams.get("id")!);
    });
    await app.goto(machines.hub.baseURL + path);
    return { app, asked };
  }

  test("returns to the other machine, and shows nothing else first", async ({ page }) => {
    await use(page, `/m/${REMOTE_ID}/session?id=remote.jsonl`, "Written on the remote");
    const { app, asked } = await start(page);
    await expect(messages(app)).toContainText("Written on the remote");
    await expect(app).toHaveURL(`${machines.hub.baseURL}/m/${REMOTE_ID}/session?id=remote.jsonl`);
    expect([...new Set(asked)]).toEqual(["remote.jsonl"]);
  });

  test("opens the newest when a link asks for it, and inside the app", async ({ page }) => {
    await use(page, "/session?id=older.jsonl", "Older on the hub");
    const { app } = await start(page, "/?newest");
    await expect(messages(app)).toContainText("Newest on the hub");
    await page.evaluate(() => history.pushState({}, "", "/"));
    await expect(messages(page)).toContainText("Newest on the hub");
  });

  for (const action of ["delete", "archive"]) {
    test(`opens the newest after ${action} of the last session`, async ({ page }) => {
      await use(page, "/session?id=older.jsonl", "Older on the hub");
      await page.goto("about:blank");
      const done = await api(machines.hub, HUB_TOKEN, "/api/archive", {
        body: { action, id: "older.jsonl", archived: false },
      });
      expect(done.ok, await done.text()).toBe(true);
      const { app } = await start(page);
      await expect(messages(app)).toContainText("Newest on the hub");
      await expect(app).toHaveURL(`${machines.hub.baseURL}/session?id=newest.jsonl`);
    });
  }

  test("opens the newest after its machine was removed", async ({ page }) => {
    await use(page, `/m/${REMOTE_ID}/session?id=remote.jsonl`, "Written on the remote");
    await page.goto("about:blank");
    const removed = await api(machines.hub, HUB_TOKEN, `/api/machines?id=${REMOTE_ID}`, {
      method: "DELETE",
    });
    expect(removed.ok, await removed.text()).toBe(true);
    const { app } = await start(page);
    await expect(messages(app)).toContainText("Newest on the hub");
    await expect(app).toHaveURL(`${machines.hub.baseURL}/session?id=newest.jsonl`);
  });

  test("opens the newest when storage is blocked", async ({ page }) => {
    await use(page, "/session?id=older.jsonl", "Older on the hub");
    await page.context().addInitScript(() => {
      IDBFactory.prototype.open = () => {
        throw new DOMException("blocked", "SecurityError");
      };
    });
    const { app } = await start(page);
    await expect(messages(app)).toContainText("Newest on the hub");
  });

  test("says that the machine is offline, and leads on", async ({ page }) => {
    await use(page, `/m/${REMOTE_ID}/session?id=remote.jsonl`, "Written on the remote");
    await page.goto("about:blank");
    await stopServerAndWait(machines.remote);

    const { app: waiting } = await start(page);
    await expect(unavailable(waiting, "machine_offline")).toBeVisible();
    const { app: leaving } = await start(page);
    await unavailable(leaving, "machine_offline").locator("[data-machine-back]").click();
    await expect(messages(leaving)).toContainText("Newest on the hub");

    const port = Number(new URL(machines.remote.baseURL).port);
    machines.remote = await launchServer(machines.remote.agentDir, port, {
      token: REMOTE_TOKEN,
      env: { STUB_PI_MODELS: "1" },
    });
    await expect(messages(waiting)).toContainText("Written on the remote", { timeout: 15_000 });
  });
});
