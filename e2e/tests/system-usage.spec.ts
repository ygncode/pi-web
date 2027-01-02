import { test, expect, collapseScratchpad } from "../lib/test";
import {
  addRemote,
  api,
  HUB_TOKEN,
  removeTwoMachines,
  seedSession,
  signIn,
  startTwoMachines,
  type TwoMachines,
} from "../lib/machines";
import { hold } from "../lib/hold";
import { stopServerAndWait } from "../lib/server";
import { realWorkingDir } from "../lib/sessions";

test.use({ serviceWorkers: "block" });

test.describe("CPU and memory in use", () => {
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
    await removeTwoMachines(machines);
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
    // The branch keeps the room for a short name, also on a phone.
    const branch = page.locator("#pi-git-branch-name");
    await branch.evaluate((name) => {
      name.textContent = "fix/login";
      name.closest<HTMLElement>("#pi-git-branch")!.hidden = false;
    });
    expect(await branch.evaluate((name) => name.scrollWidth - name.clientWidth)).toBe(0);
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

  test("opens from the machine's name above the message box", async ({ page }, testInfo) => {
    await page.goto(`${machines.hub.baseURL}/m/pirc/session?id=on-remote.jsonl`);
    const name = page.locator("[data-composer-machine] button");
    await expect(name).toHaveAccessibleName("CPU and memory in use on pirc");
    await expect(page.locator("[data-system-usage]")).toBeVisible();
    const popover = page.getByRole("dialog", { name: "CPU and memory in use on pirc" });

    if (await page.evaluate(() => matchMedia("(hover: none)").matches)) {
      const reach = await name.evaluate((button) => {
        const { left, top, width, height } = button.getBoundingClientRect();
        const hits = (y: number) => document.elementFromPoint(left + width / 2, y) === button;
        let [first, last] = [top, top + height];
        while (hits(first - 1)) first -= 1;
        while (hits(last + 1)) last += 1;
        return { width, height: last - first };
      });
      expect(reach.height).toBeGreaterThanOrEqual(42);
      // The message box begins where it did: its first line is not covered.
      const message = (await page.locator("#pi-chat-message").boundingBox())!;
      await page.touchscreen.tap(message.x + 80, message.y + 16);
      await expect(page.locator("#pi-chat-message")).toBeFocused();
      await expect(popover).toHaveCount(0);
      await name.tap();
    } else {
      await name.focus();
      await page.keyboard.press("Enter");
    }
    await expect(popover).toHaveText(/pirc\s*CPU \d+%\s+MEM \d+%/);
    await expect(popover).toBeInViewport({ ratio: 1 });
    await expect(popover).toBeFocused();
    await page.screenshot({ path: testInfo.outputPath("popover.png") });
    await page.keyboard.press("Escape");
    await expect(popover).toHaveCount(0);
    await expect(name).toBeFocused();
  });

  test("shows the other machines in the palette, and nothing moves", async ({ page }, testInfo) => {
    const longName = "the-old-build-server-in-the-basement-behind-the-washing-machine";
    const renamed = await api(machines.hub, HUB_TOKEN, "/api/machines", {
      body: { id: "pirc", name: longName, url: machines.remote.baseURL },
    });
    expect(renamed.ok).toBe(true);
    const held = await hold(
      page,
      (request) => new URL(request.url()).pathname === "/m/pirc/api/system-usage",
    );
    await page.goto(`${machines.hub.baseURL}/session?id=on-hub.jsonl`);
    await expect(page.locator("#messages")).toContainText("Written on the hub");
    const openPalette = () =>
      page.evaluate(() =>
        (window as unknown as { __piOpenSessionPalette: () => void }).__piOpenSessionPalette(),
      );
    await openPalette();
    const row = page.locator('[data-palette-machine="pirc"]');
    const numbers = row.locator(".machine-usage--known");
    const status = row.locator(".machine-menu-status");
    const places = async () => [
      await row.boundingBox(),
      await row.locator(".palette-result-title").boundingBox(),
      await row.locator(".machine-status-slot").boundingBox(),
    ];

    await held.arrived;
    await expect(status).toHaveText("Ready");
    await expect(status).toHaveCSS("opacity", "1");
    await expect(numbers).toHaveCount(0);
    const before = await places();
    await held.release();
    await expect(numbers).toHaveText(/CPU \d+%\s+MEM \d+%/);
    await expect(status).toHaveCSS("opacity", "0");
    expect(await places()).toEqual(before);
    // A long name gives way to the numbers.
    const [box, name, end] = before;
    expect(name!.x + name!.width).toBeLessThanOrEqual(end!.x);
    expect(name!.width).toBeGreaterThan(100);
    expect(end!.x + end!.width).toBeLessThanOrEqual(box!.x + box!.width);
    await page.screenshot({ path: testInfo.outputPath("palette.png") });

    const { command, touch } = await page.evaluate(() => ({
      command: /mac/i.test(navigator.platform) ? "Meta" : "Control",
      touch: matchMedia("(hover: none)").matches,
    }));
    await page.keyboard.down(command);
    await expect(row.locator("kbd")).toBeVisible({ visible: !touch });
    await expect(row.locator(".machine-usage")).toHaveCSS("opacity", touch ? "1" : "0");
    expect(await places()).toEqual(before);
    await page.keyboard.up(command);

    await stopServerAndWait(machines.remote);
    await expect(status).toHaveText("Offline");
    await expect(row.locator(".machine-usage")).toHaveCount(0);
    await expect(status).toHaveCSS("opacity", "1");
  });
});
