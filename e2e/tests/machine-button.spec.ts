import type { Page } from "@playwright/test";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import {
  addRemote,
  api,
  HUB_TOKEN,
  machineOption,
  openMachineMenu,
  openSidebar,
  REMOTE_ID,
  removeTwoMachines,
  seedSession,
  signIn,
  startTwoMachines,
  switcher,
  unavailable,
  type TwoMachines,
} from "../lib/machines";
import { hold } from "../lib/hold";
import { stopServerAndWait } from "../lib/server";
import { realWorkingDir } from "../lib/sessions";

// The machine button is beside the settings gear in the sidebar and nowhere else.
// Every page of a machine must still lead to another one.

const SESSION = "on-hub.jsonl";
const LONG_NAME = "build-server-in-the-basement-of-the-old-office";

// The service worker would hide the held request from page.route() on WebKit.
test.use({ serviceWorkers: "block" });

test.describe("the machine button", () => {
  let machines: TwoMachines;

  test.describe.configure({ timeout: 90_000 });

  test.beforeEach(async ({ page }, testInfo) => {
    const cwd = realWorkingDir();
    machines = await startTwoMachines(`button-${testInfo.workerIndex}`, {
      hub: (dir) => seedSession(dir, SESSION, cwd, "Written on the hub"),
      remote: (dir) => seedSession(dir, "on-remote.jsonl", cwd, "Written on the remote"),
    });
    await addRemote(machines);
    await signIn(page, machines.hub);
    await collapseScratchpad(page);
    await page.addInitScript(() => localStorage.setItem("pi-web:v1:left-sidebar-tab", "projects"));
  });

  test.afterEach(() => removeTwoMachines(machines));

  const inHeader = (page: Page) => page.locator(".session-header-bar [data-machine-switcher]");
  const gear = (page: Page) => page.locator(".sidebar-settings-link");
  const menu = (page: Page) => page.locator(".machine-menu");

  async function openHub(page: Page) {
    await page.goto(`${machines.hub.baseURL}/session?id=${SESSION}`);
    await expect(page.locator("#messages")).toContainText("Written on the hub");
  }

  async function expectMenuInSidebar(page: Page) {
    await expect(menu(page)).toBeInViewport({ ratio: 0.99 });
    const box = (await menu(page).boundingBox())!;
    const sidebar = (await page.locator("#sidebar").boundingBox())!;
    const button = (await switcher(page).boundingBox())!;
    const right = sidebar.x + sidebar.width - (box.x + box.width);
    expect(right).toBeGreaterThanOrEqual(8);
    expect(right).toBeLessThanOrEqual(9.5); // with the sidebar's border
    expect(box.x - sidebar.x).toBeGreaterThanOrEqual(8);
    expect(box.y - sidebar.y).toBeGreaterThanOrEqual(7.5);
    // Just above its button.
    expect(box.x).toBeLessThan(button.x + button.width);
    expect(button.y - (box.y + box.height)).toBeGreaterThanOrEqual(0);
    expect(button.y - (box.y + box.height)).toBeLessThanOrEqual(20);
    expect(await menu(page).evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    // Nothing covers it either.
    for (const item of await menu(page).locator('[role^="menuitem"]').all()) {
      await item.click({ trial: true });
    }
  }

  test("is beside the settings gear, and its menu fits", async ({ page }) => {
    await openHub(page);
    await openSidebar(page);
    const button = (await switcher(page).boundingBox())!;
    const settings = (await gear(page).boundingBox())!;
    expect(settings.x - (button.x + button.width)).toBeGreaterThanOrEqual(0);
    expect(settings.x - (button.x + button.width)).toBeLessThanOrEqual(12);
    const middle = (box: typeof button) => box.y + box.height / 2;
    expect(Math.abs(middle(button) - middle(settings))).toBeLessThanOrEqual(1);

    await switcher(page).click();
    await expectMenuInSidebar(page);
    await page.keyboard.press("Escape");
    await expect(switcher(page)).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("[data-machine-all]")).toBeFocused();
    await page.keyboard.press("End");
    await expect(page.locator("[data-machine-add]")).toBeFocused();
    await page.keyboard.press("Escape");

    for (const tab of ["Sessions", "Outline"]) {
      await page.getByRole("tab", { name: tab }).click();
      await switcher(page).click();
      await expectMenuInSidebar(page);
      await page.keyboard.press("Escape");
    }
  });

  test("leaves room for the numbers of a long session list", async ({ page }) => {
    await openHub(page);
    await openSidebar(page);
    await page.getByRole("tab", { name: "Sessions" }).click();
    const count = page.locator("#sidebar-session-status > span").first();
    await expect(count).toContainText("1–1 / 1");
    await count.locator("[aria-hidden]").evaluate((el) => (el.textContent = "981–1000 / 1234"));
    expect(await count.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    const row = page.locator("#sidebar-session-status");
    expect(await row.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await expect(switcher(page)).toBeInViewport({ ratio: 0.99 });
  });

  test("is not in the header, and leaves no gap there", async ({ page }) => {
    await openHub(page);
    await expect(switcher(page)).toHaveCount(1);
    await expect(inHeader(page)).toHaveCount(0);
    const isMobile = await isMobileLayout(page);
    if (!isMobile) await page.locator("#hide-sidebar").click();
    await expect(switcher(page)).not.toBeInViewport();
    await expect(inHeader(page)).toHaveCount(0);

    const title = (await page.locator(".session-header-title").boundingBox())!;
    if (isMobile) {
      const projects = (await page.locator("[data-manage-projects-btn]").boundingBox())!;
      expect(title.x - (projects.x + projects.width)).toBeLessThanOrEqual(9);
    } else {
      const middle = await page.evaluate(() => document.documentElement.clientWidth / 2);
      expect(Math.abs(title.x + title.width / 2 - middle)).toBeLessThanOrEqual(1);
    }
  });

  test("does not flash in the header while a session loads", async ({ page }) => {
    await page.route(
      (url) => url.pathname === `/m/${REMOTE_ID}/api/session`,
      async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 100));
        await route.continue();
      },
    );
    await page.addInitScript(() => {
      const seen = new Set<string>();
      Object.assign(window, { e2eButtons: seen });
      const look = () => {
        for (const button of document.querySelectorAll("[data-machine-switcher]")) {
          seen.add(button.closest(".session-header-bar") ? "header" : "sidebar");
        }
        requestAnimationFrame(look);
      };
      look();
    });
    await page.goto(`${machines.hub.baseURL}/m/${REMOTE_ID}/session?id=on-remote.jsonl`);
    await expect(page.locator("#messages")).toContainText("Written on the remote");
    const seen = () =>
      page.evaluate(() => [...(window as unknown as { e2eButtons: Set<string> }).e2eButtons]);
    await expect.poll(seen).toContain("sidebar");
    expect(await seen()).toEqual(["sidebar"]);
  });

  test("reaches another machine from one that is offline", async ({ page }) => {
    await openHub(page);
    await stopServerAndWait(machines.remote);
    await openMachineMenu(page);
    await machineOption(page, REMOTE_ID).click();
    await expect(unavailable(page, "machine_offline")).toBeVisible();
    // The drawer closed, as for any other choice in it.
    await expect(page.locator("#sidebar-overlay")).toBeHidden();
    await expect(inHeader(page)).toHaveCount(0);
    await openMachineMenu(page);
    await expectMenuInSidebar(page);
    await machineOption(page, "").click();
    await expect(page.locator("#messages")).toContainText("Written on the hub");

    // Pages without the sidebar.
    for (const path of ["settings", "schedules"]) {
      await page.goto(`${machines.hub.baseURL}/m/${REMOTE_ID}/${path}`);
      const notice = unavailable(page, "machine_offline");
      await expect(notice).toBeVisible();
      await expect(page.locator(".session-header-bar")).toHaveCount(0);
      await notice.locator("[data-machine-back]").click();
      await expect(page.locator("#messages")).toContainText("Written on the hub");
    }
  });

  test("reaches another machine from a session that does not exist", async ({ page }) => {
    await page.goto(`${machines.hub.baseURL}/m/${REMOTE_ID}/session?id=gone.jsonl`);
    await expect(page.locator(".session-loading--error")).toBeVisible();
    await openMachineMenu(page);
    await machineOption(page, "").click();
    await expect(page.locator("#messages")).toContainText("Written on the hub");
  });

  test("reaches another machine while a session hangs", async ({ page }) => {
    const session = await hold(
      page,
      (request) => new URL(request.url()).pathname === `/m/${REMOTE_ID}/api/session`,
    );
    await page.goto(`${machines.hub.baseURL}/m/${REMOTE_ID}/session?id=on-remote.jsonl`);
    await session.arrived;
    await openMachineMenu(page);
    await machineOption(page, "").click();
    await expect(page.locator("#messages")).toContainText("Written on the hub");
    await session.release();
  });

  for (const locale of ["de", "my"]) {
    test(`its menu stays in the sidebar with long names and statuses (${locale})`, async ({ page }) => {
      const saved = await api(machines.hub, HUB_TOKEN, "/api/settings", {
        body: { settings: { "pi-web:v1:locale": locale } },
      });
      expect(saved.ok, await saved.text()).toBe(true);
      await page.route(
        (url) => url.pathname === "/api/machines",
        async (route) => {
          const response = await route.fetch();
          const list = await response.json();
          const [remote] = list.machines;
          list.machines = ["ready", "offline", "unauthorized", "outdated", "pi_not_ready"].map(
            (status) => ({ ...remote, id: status, name: `${LONG_NAME}-${status}`, status }),
          );
          await route.fulfill({ response, json: list });
        },
      );
      await openHub(page);
      const isMobile = await isMobileLayout(page);
      for (const width of isMobile ? [0] : [240, 840]) {
        if (width) {
          await page.evaluate((px) => localStorage.setItem("pi-share:v1:sidebar-width", `${px}`), width);
          await page.reload();
        }
        await openMachineMenu(page);
        await expectMenuInSidebar(page);
        for (const status of await menu(page).locator(".machine-menu-status").all()) {
          expect(await status.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
        }
        for (const name of await menu(page).locator(".machine-menu-name").all()) {
          expect((await name.boundingBox())!.width).toBeGreaterThanOrEqual(80);
        }
        await page.keyboard.press("Escape");
      }

      // A low window: the menu scrolls.
      await page.setViewportSize({ width: page.viewportSize()!.width, height: 320 });
      await openMachineMenu(page);
      await expectMenuInSidebar(page);
      expect(await menu(page).evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
    });
  }

  for (const locale of ["en", "de", "my"]) {
    test(`its menu shows CPU and memory, and nothing moves (${locale})`, async ({ page }, testInfo) => {
      const saved = await api(machines.hub, HUB_TOKEN, "/api/settings", {
        body: { settings: { "pi-web:v1:locale": locale } },
      });
      expect(saved.ok, await saved.text()).toBe(true);
      const renamed = await api(machines.hub, HUB_TOKEN, "/api/machines", {
        body: { id: REMOTE_ID, name: LONG_NAME, url: machines.remote.baseURL },
      });
      expect(renamed.ok, await renamed.text()).toBe(true);
      await openHub(page);
      const isMobile = await isMobileLayout(page);
      for (const width of isMobile ? [0] : [240, 280, 400]) {
        if (width) {
          await page.evaluate((px) => localStorage.setItem("pi-share:v1:sidebar-width", `${px}`), width);
          await page.reload();
        }
        const held = await hold(
          page,
          (request) => new URL(request.url()).pathname === `/m/${REMOTE_ID}/api/system-usage`,
        );
        await openMachineMenu(page);
        await held.arrived;
        const row = machineOption(page, REMOTE_ID);
        const name = row.locator(".machine-menu-name");
        const numbers = row.locator(".machine-usage--known");
        const places = async () => [
          await menu(page).boundingBox(),
          await row.boundingBox(),
          await name.boundingBox(),
        ];
        await expect(numbers).toHaveCount(0);
        await expect(row.locator(".machine-menu-status")).toHaveCSS("opacity", "1");
        const before = await places();
        await held.release();
        await expect(numbers).toHaveText(/\d+%.*\d+%/s);
        await expect(row.locator(".machine-menu-status")).toHaveCSS("opacity", "0");
        await expect(machineOption(page, "").locator(".machine-usage--known")).toBeVisible();
        expect(await places()).toEqual(before);

        const nameBox = (await name.boundingBox())!;
        const box = (await numbers.boundingBox())!;
        const isBelow = box.y >= nameBox.y + nameBox.height;
        expect(isBelow).toBe(width === 240 || width === 280); // a drawer has room beside the name
        if (isBelow) expect(Math.abs(box.x - nameBox.x)).toBeLessThanOrEqual(1);
        else expect(nameBox.x + nameBox.width).toBeLessThanOrEqual(box.x);
        expect(nameBox.width).toBeGreaterThanOrEqual(120);
        await expectMenuInSidebar(page);
        await page.screenshot({ path: testInfo.outputPath(`menu-${width}.png`) });
        await page.keyboard.press("Escape");
      }
    });
  }

  test("a long name, many machines and a narrow sidebar fit", async ({ page }) => {
    for (let i = 0; i < 14; i++) {
      const saved = await api(machines.hub, HUB_TOKEN, "/api/machines", {
        body: { name: `${LONG_NAME}-${i}`, url: `http://127.0.0.1:${i + 1}`, token: "none" },
      });
      expect(saved.ok, await saved.text()).toBe(true);
    }
    const { machines: list } = await (
      await api(machines.hub, HUB_TOKEN, "/api/machines")
    ).json();
    const id = list.find(({ name }: { name: string }) => name === `${LONG_NAME}-0`).id;
    await page.addInitScript(() => {
      localStorage.setItem("pi-share:v1:sidebar-width", "240");
      localStorage.setItem("pi-web:v1:machines:all-view", "false");
    });
    await page.goto(`${machines.hub.baseURL}/m/${id}/session?id=x.jsonl`);
    await expect(page.locator("[data-machine-unavailable]")).toBeVisible();
    await expect(switcher(page)).toContainText(LONG_NAME);
    await openSidebar(page);
    const row = page.locator(".tree-status").filter({ visible: true });
    expect(await row.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await expect(gear(page)).toBeInViewport({ ratio: 0.99 });
    await switcher(page).click();
    await expectMenuInSidebar(page);
  });
});
