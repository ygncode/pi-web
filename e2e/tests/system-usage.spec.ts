import { test, expect, collapseScratchpad } from "../lib/test";
import {
  addRemote,
  removeServer,
  seedSession,
  signIn,
  startTwoMachines,
  type TwoMachines,
} from "../lib/machines";
import { realWorkingDir } from "../lib/sessions";

test.describe("CPU and memory beside btw", () => {
  let machines: TwoMachines;
  test.describe.configure({ timeout: 90_000 });

  test.beforeEach(async ({ page }, testInfo) => {
    const cwd = realWorkingDir();
    machines = await startTwoMachines(`usage-${testInfo.workerIndex}`, {
      hub: (dir) => seedSession(dir, "on-hub.jsonl", cwd, "Written on the hub"),
      remote: (dir) => seedSession(dir, "on-remote.jsonl", cwd, "Written on the remote"),
    });
    await addRemote(machines);
    await signIn(page, machines.hub);
    await collapseScratchpad(page);
  });

  test.afterEach(async () => {
    await removeServer(machines?.hub);
    await removeServer(machines?.remote);
  });

  test("shows the session's machine, refreshes, and can be turned off", async ({
    page,
  }, testInfo) => {
    const asked: string[] = [];
    page.on("request", (request) => {
      const { pathname } = new URL(request.url());
      if (pathname.endsWith("/api/system-usage")) asked.push(pathname);
    });
    const usage = page.locator("[data-system-usage]");
    await page.clock.install(); // to skip the 2 seconds between refreshes

    await page.goto(`${machines.hub.baseURL}/m/pirc/session?id=on-remote.jsonl`);
    await expect(usage).toHaveText(/CPU \d+%\s+MEM \d+%/, { timeout: 10_000 });
    await expect(usage).toHaveAttribute("title", /pirc/);
    await expect(usage).toBeInViewport({ ratio: 1 });
    await expect
      .poll(async () => {
        await page.clock.runFor(2000);
        return asked.length;
      })
      .toBeGreaterThan(2);
    expect(new Set(asked)).toEqual(new Set(["/m/pirc/api/system-usage"]));
    // Nothing in the bar may overlap or push the page wider.
    const box = (await usage.boundingBox())!;
    const btw = (await page.locator("#pi-btw-button").boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(btw.x);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await page.screenshot({ path: testInfo.outputPath("usage.png") });

    asked.length = 0;
    await page.goto(`${machines.hub.baseURL}/session?id=on-hub.jsonl`);
    await expect(usage).toBeVisible();
    expect(new Set(asked)).toEqual(new Set(["/api/system-usage"]));

    await page.goto(`${machines.hub.baseURL}/settings?section=sessionDisplay`);
    const saved = page.waitForResponse((response) => response.request().method() === "POST");
    await page
      .locator(".settings-toggle", {
        has: page.locator('[data-setting="pi-web:v1:system-usage:enabled"]'),
      })
      .click();
    await saved;
    asked.length = 0;
    await page.goto(`${machines.hub.baseURL}/m/pirc/session?id=on-remote.jsonl`);
    await expect(page.locator("#messages")).toContainText("Written on the remote");
    await page.clock.runFor(10_000); // several refreshes
    // A request made meanwhile would have been seen before this one.
    await page.evaluate(() => fetch("/api/machine-info"));
    await expect(usage).toHaveCount(0);
    expect(asked).toEqual([]);
  });
});
