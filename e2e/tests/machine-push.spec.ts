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

  test.beforeEach(async ({}, testInfo) => {
    const cwd = realWorkingDir();
    id = `push-${randomUUID()}.jsonl`;
    push = await PushService.start(`push-${testInfo.workerIndex}`);
    machines = await startTwoMachines(
      `push-${testInfo.workerIndex}`,
      {
        hub: (dir) => seedSession(dir, id, cwd, "Session on the hub"),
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
  test("a notification stays away only from the session on screen", async ({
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

    /** Hands the next push to the service worker, as the browser would. */
    let handled = 0;
    async function notificationsOfNextPush() {
      await expect.poll(() => push.received.length).toBe(handled + 1);
      return worker.evaluate(async (payload) => {
        const scope = self as unknown as {
          registration: { showNotification: (title: string, options: { body: string }) => void };
          PushEvent: new (type: string, init: { data: string }) => Event;
        };
        const shown: string[] = [];
        scope.registration.showNotification = (_, { body }) => void shown.push(body);
        const event = new scope.PushEvent("push", { data: JSON.stringify(payload) });
        const work: Promise<unknown>[] = [];
        Object.assign(event, { waitUntil: (promise: Promise<unknown>) => work.push(promise) });
        self.dispatchEvent(event);
        await Promise.all(work);
        return shown;
      }, push.received[handled++]);
    }

    await expect(page.locator("#messages")).toContainText("Session on the hub");
    await startRun(hub, HUB_TOKEN, id, "one [[steps:1:500]]");
    expect(await notificationsOfNextPush()).toEqual([]);
    await expect.poll(sounds).toBe(1);

    await startRun(remote, REMOTE_TOKEN, id, "two [[steps:1:500]]");
    expect(await notificationsOfNextPush()).toEqual([`Response ready on ${REMOTE_ID}`]);

    // Inside the app, so for the service worker the page keeps its first address.
    await page.evaluate((url) => history.pushState({}, "", url), `/m/${REMOTE_ID}/session?id=${id}`);
    await expect(page.locator("#messages")).toContainText("Session on the remote");
    await startRun(remote, REMOTE_TOKEN, id, "three [[steps:1:500]]");
    expect(await notificationsOfNextPush()).toEqual([]);
    await expect.poll(sounds).toBe(2);
    await startRun(hub, HUB_TOKEN, id, "four [[steps:1:500]]");
    expect(await notificationsOfNextPush()).toEqual(["Response ready"]);

    await page.evaluate(() => history.pushState({}, "", "/settings"));
    await expect(page.locator(".settings-pane")).toBeAttached();
    await startRun(hub, HUB_TOKEN, id, "five [[steps:1:500]]");
    expect(await notificationsOfNextPush()).toEqual(["Response ready"]);
    expect(await sounds()).toBe(2);
  });

  test("a run that ends on a machine leads to its session there", async ({ page }) => {
    const { hub, remote } = machines!;
    const ready = {
      type: "session-done",
      machine: REMOTE_ID,
      url: `/m/${REMOTE_ID}/session?id=${id}`,
      title: "pi session",
      body: `Response ready on ${REMOTE_ID}`,
    };
    await startRun(remote, REMOTE_TOKEN, id, "on the remote [[steps:1:held]]");
    await startRun(hub, HUB_TOKEN, id, "on the hub");
    await expect
      .poll(() => push.received)
      .toEqual([
        { type: "session-done", sessionId: id, title: "pi session", body: "Response ready" },
      ]);
    releaseRun(id);
    await expect.poll(() => push.received.slice(1)).toEqual([ready]);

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
    await expect.poll(() => push.received.slice(2)).toEqual([ready]);
  });
});
