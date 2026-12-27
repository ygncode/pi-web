import type { Page } from "@playwright/test";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import {
  addRemote,
  api,
  HUB_TOKEN,
  machineOption,
  REMOTE_ID,
  removeTwoMachines,
  seedSession,
  signIn,
  startTwoMachines,
  switcher,
  unavailable,
  type TwoMachines,
} from "../lib/machines";
import { stopServerAndWait } from "../lib/server";
import { realWorkingDir } from "../lib/sessions";

// Where the machine button is: beside the settings gear while the sidebar is on
// screen, else in the header. switcher() fails on two visible buttons, so each
// check also proves that there is one.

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

  async function openDrawer(page: Page) {
    if (!(await isMobileLayout(page))) return;
    await page.locator("#tree-toggle").click();
    await expect.poll(async () => (await page.locator("#sidebar").boundingBox())!.x).toBe(0);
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
    await openDrawer(page);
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

  test("is in the header while the sidebar is closed", async ({ page }) => {
    await openHub(page);
    if (!(await isMobileLayout(page))) {
      await expect(inHeader(page)).toBeHidden();
      await page.locator("#hide-sidebar").click();
    }
    await expect(switcher(page)).toHaveCount(1);
    await expect(inHeader(page)).toBeVisible();
    await switcher(page).click();
    await expectMenuOnScreen(page);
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
        // A slow load, with its loading state on the page, shows the button.
        const waiting = !document.querySelector(".content-container > *");
        for (const button of document.querySelectorAll("[data-machine-switcher]")) {
          if (!button.checkVisibility({ visibilityProperty: true })) continue;
          if (button.closest(".session-header-bar")) seen.add(waiting ? "flash" : "header");
          else seen.add("sidebar");
        }
        requestAnimationFrame(look);
      };
      look();
    });
    await page.goto(`${machines.hub.baseURL}/m/${REMOTE_ID}/session?id=on-remote.jsonl`);
    await expect(page.locator("#messages")).toContainText("Written on the remote");
    test.skip(await isMobileLayout(page), "the drawer is closed, so the button stays in the header");
    await expect(switcher(page)).toBeVisible();
    const seen = await page.evaluate(() => [
      ...(window as unknown as { e2eButtons: Set<string> }).e2eButtons,
    ]);
    expect(seen).toContain("sidebar");
    expect(seen).not.toContain("flash");
  });

  test("reaches another machine from one that is offline", async ({ page }) => {
    await openHub(page);
    await stopServerAndWait(machines.remote);
    await openDrawer(page);
    await switcher(page).click();
    await machineOption(page, REMOTE_ID).click();
    await expect(unavailable(page, "machine_offline")).toBeVisible();
    // The drawer closed, as for any other choice in it.
    await expect(page.locator("#sidebar-overlay")).toBeHidden();
    await switcher(page).click();
    await expectMenuOnScreen(page);
    await machineOption(page, "").click();
    await expect(page.locator("#messages")).toContainText("Written on the hub");

    // Pages without the sidebar.
    await page.goto(`${machines.hub.baseURL}/m/${REMOTE_ID}/settings`);
    await expect(unavailable(page, "machine_offline")).toBeVisible();
    await switcher(page).click();
    await expectMenuOnScreen(page);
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
    await openDrawer(page);
    const row = page.locator(".tree-status").filter({ visible: true });
    expect(await row.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await expect(gear(page)).toBeInViewport({ ratio: 0.99 });
    await switcher(page).click();
    await expectMenuOnScreen(page);
  });
});
