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

  async function expectMenuOnScreen(page: Page) {
    await expect(menu(page)).toBeInViewport({ ratio: 0.99 });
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
    await expectMenuOnScreen(page);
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
      await expectMenuOnScreen(page);
      await page.keyboard.press("Escape");
    }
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
    await expectMenuOnScreen(page);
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
    await expectMenuOnScreen(page);
  });
});
