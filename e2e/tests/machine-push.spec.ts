import { randomUUID } from "node:crypto";
import { collapseScratchpad, expect, test } from "../lib/test";
import { releaseRun } from "../lib/chat";
import {
  addRemote,
  api,
  HUB_TOKEN,
  REMOTE_ENV,
  REMOTE_ID,
  REMOTE_TOKEN,
  removeTwoMachines,
  seedSession,
  signIn,
  startRun,
  startTwoMachines,
  unavailable,
  type TwoMachines,
} from "../lib/machines";
import { PushService } from "../lib/push-service";
import { launchServer, stopServerAndWait } from "../lib/server";
import { realWorkingDir } from "../lib/sessions";

// The device is subscribed with the hub only.

test.describe("notifications from several machines", () => {
  test.skip(process.platform !== "linux", "Go takes the push service's certificate only on Linux");
  test.describe.configure({ timeout: 90_000 });

  let machines: TwoMachines | undefined;
  let push: PushService;
  let id: string; // the same session id on both machines
  let second: string; // another one on the hub

  test.beforeEach(async ({}, testInfo) => {
    const cwd = realWorkingDir();
    id = `push-${randomUUID()}.jsonl`;
    second = `push-${randomUUID()}.jsonl`;
    push = await PushService.start(`push-${testInfo.workerIndex}`);
    machines = await startTwoMachines(
      `push-${testInfo.workerIndex}`,
      {
        hub: (dir) => {
          seedSession(dir, id, cwd, "Session on the hub");
          seedSession(dir, second, cwd, "Second session on the hub");
        },
        remote: (dir) => seedSession(dir, id, cwd, "Session on the remote"),
      },
      { hub: push.env },
    );
    const saved = await api(machines.hub, HUB_TOKEN, "/api/push/subscribe", {
      body: push.subscription,
    });
    expect(saved.ok).toBe(true);
    await addRemote(machines);
  });

  test.afterEach(async () => {
    await removeTwoMachines(machines);
    push?.close();
  });

  // Playwright reaches the service worker in Chromium only.
  test("one notification per machine counts the sessions that are not on screen", async ({
    page,
    context,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "needs access to the service worker");
    const { hub, remote } = machines!;
    await api(hub, HUB_TOKEN, "/api/settings", {
      body: { settings: { "pi-share:v1:notify-on-done": "true" } },
    });
    await signIn(page, hub);
    await collapseScratchpad(page);
    await page.addInitScript(() => {
      const sounds: string[] = [];
      Object.assign(window, { sounds });
      window.Audio = function (src: string) {
        return { play: async () => void sounds.push(src) };
      } as unknown as typeof Audio;
      PushManager.prototype.getSubscription = async () => ({}) as PushSubscription;
    });
    const sounds = () =>
      page.evaluate(() => (window as unknown as { sounds: string[] }).sounds.length);
    await page.goto(`${hub.baseURL}/session?id=${id}`);
    await page.evaluate(async () => void (await navigator.serviceWorker.ready));
    const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"));

    // The headless browser refuses notifications, so this keeps them as it would.
    await worker.evaluate(() => {
      const { registration } = self as unknown as { registration: ServiceWorkerRegistration };
      const byTag = new Map<string, Notification>();
      registration.showNotification = async (title, options = {}) => {
        const tag = options.tag!;
        const close = () => void byTag.delete(tag);
        byTag.set(tag, { title, ...options, close } as unknown as Notification);
      };
      registration.getNotifications = async ({ tag } = {}) =>
        [...byTag.values()].filter((notification) => !tag || notification.tag === tag);
    });
    const shown = () =>
      worker.evaluate(async () => {
        const { registration } = self as unknown as { registration: ServiceWorkerRegistration };
        return (await registration.getNotifications()).map(({ body }) => body).sort();
      });

    /** Hands the next push to the service worker, as the browser would. */
    let handled = 0;
    async function notificationsAfterNextPush() {
      await expect.poll(() => push.received.length).toBe(handled + 1);
      await worker.evaluate(async (payload) => {
        const scope = self as unknown as {
          PushEvent: new (type: string, init: { data: string }) => Event;
        };
        const event = new scope.PushEvent("push", { data: JSON.stringify(payload) });
        const work: Promise<unknown>[] = [];
        Object.assign(event, { waitUntil: (promise: Promise<unknown>) => work.push(promise) });
        self.dispatchEvent(event);
        await Promise.all(work);
      }, push.received[handled++]);
      return shown();
    }

    await expect(page.locator("#messages")).toContainText("Session on the hub");
    await startRun(hub, HUB_TOKEN, id, "one [[steps:1:500]]");
    expect(await notificationsAfterNextPush()).toEqual([]);
    await expect.poll(sounds).toBe(1);

    await startRun(remote, REMOTE_TOKEN, id, "two [[steps:1:500]]");
    expect(await notificationsAfterNextPush()).toEqual([`Response ready on ${REMOTE_ID}`]);

    // Inside the app, so for the service worker the page keeps its first address.
    // Opening the session also takes its notification away.
    await page.evaluate((url) => history.pushState({}, "", url), `/m/${REMOTE_ID}/session?id=${id}`);
    await expect(page.locator("#messages")).toContainText("Session on the remote");
    await expect.poll(shown).toEqual([]);
    await startRun(remote, REMOTE_TOKEN, id, "three [[steps:1:500]]");
    expect(await notificationsAfterNextPush()).toEqual([]);

    await page.evaluate(() => history.pushState({}, "", "/settings"));
    await expect(page.locator(".settings-pane")).toBeAttached();
    await startRun(hub, HUB_TOKEN, id, "four [[steps:1:500]]");
    expect(await notificationsAfterNextPush()).toEqual(["Response ready"]);
    await startRun(hub, HUB_TOKEN, id, "five [[steps:1:500]]");
    expect(await notificationsAfterNextPush()).toEqual(["Response ready"]);
    await startRun(hub, HUB_TOKEN, second, "six [[steps:1:500]]");
    expect(await notificationsAfterNextPush()).toEqual(["2 responses ready"]);
    await startRun(remote, REMOTE_TOKEN, id, "seven [[steps:1:500]]");
    expect(await notificationsAfterNextPush()).toEqual([
      "2 responses ready",
      `Response ready on ${REMOTE_ID}`,
    ]);
    // "one" and "three". The others ended within 30 seconds of a sound.
    expect(await sounds()).toBe(2);

    await page.evaluate((url) => history.pushState({}, "", url), `/session?id=${id}`);
    await expect(page.locator("#messages")).toContainText("Session on the hub");
    await expect.poll(shown).toEqual(["Response ready", `Response ready on ${REMOTE_ID}`]);
  });

  test("a run that ends on a machine leads to its session there", async ({ page }) => {
    const { hub, remote } = machines!;
    const ready = {
      type: "session-done",
      machine: REMOTE_ID,
      machineName: REMOTE_ID,
      url: `/m/${REMOTE_ID}/session?id=${id}`,
      title: "pi session",
      body: `Response ready on ${REMOTE_ID}`,
    };
    await startRun(remote, REMOTE_TOKEN, id, "on the remote [[steps:1:held]]");
    await startRun(hub, HUB_TOKEN, id, "on the hub");
    await expect
      .poll(() => push.received)
      .toMatchObject([
        { type: "session-done", sessionId: id, title: "pi session", body: "Response ready" },
      ]);
    releaseRun(id);
    await expect.poll(() => push.received.slice(1)).toMatchObject([ready]);

    await stopServerAndWait(remote);
    await signIn(page, hub);
    await collapseScratchpad(page);
    await page.goto(hub.baseURL + push.received[1].url);
    await expect(unavailable(page, "machine_offline")).toBeVisible();
    machines!.remote = await launchServer(remote.agentDir, Number(new URL(remote.baseURL).port), {
      token: REMOTE_TOKEN,
      env: REMOTE_ENV,
    });
    await expect(page.locator("#messages")).toContainText("Session on the remote");
    await expect(page.locator("#messages")).not.toContainText("Session on the hub");

    // The restart itself is no reason for a notification; the next run is.
    await startRun(machines!.remote, REMOTE_TOKEN, id, "after the restart");
    await expect.poll(() => push.received.slice(2)).toMatchObject([ready]);
  });
});
