import type { Page } from "@playwright/test";
import { lowDensityInWebKit } from "../lib/density";
import { test, expect } from "../lib/test";
import {
  api,
  HUB_TOKEN,
  removeServer,
  REMOTE_TOKEN,
  signIn,
  startQuietServer,
} from "../lib/machines";
import type { StartedServer } from "../lib/server";
import { UpdatableMachine } from "../lib/updatable-machine";

test.use(lowDensityInWebKit);

// Updating other machines from the hub's Settings. The hub is a real server; the
// machines only answer what an update asks of them.

const row = (page: Page, id: string) => page.locator(`[data-machine-row="${id}"]`);
const updateButton = (page: Page, id: string) => row(page, id).locator("[data-machine-update]");
const result = (page: Page, id: string) => row(page, id).locator("[data-machine-update-result]");
const dialog = (page: Page) => page.getByRole("alertdialog");

test.describe("updating machines", () => {
  let hub: StartedServer;
  let pirc: UpdatableMachine;
  let work: UpdatableMachine;

  test.describe.configure({ timeout: 90_000 });

  test.beforeEach(async ({ page }, testInfo) => {
    hub = await startQuietServer(`agent-update-${testInfo.project.name.replaceAll(" ", "-")}-${testInfo.workerIndex}`, {
      token: HUB_TOKEN,
      // No proxy listens there, so the hub never finds a release for itself.
      env: { PI_WEB_MACHINES_ALLOW_LOOPBACK: "1", HTTPS_PROXY: "http://127.0.0.1:1" },
    });
    pirc = new UpdatableMachine("pirc");
    work = new UpdatableMachine("work");
    for (const machine of [pirc, work]) {
      const saved = await api(hub, HUB_TOKEN, "/api/machines", {
        body: { name: machine.name, url: await machine.start(), token: REMOTE_TOKEN },
      });
      expect(saved.ok, await saved.text()).toBe(true);
    }
    await signIn(page, hub);
  });

  test.afterEach(async () => {
    pirc?.stop();
    work?.stop();
    await removeServer(hub);
  });

  const open = async (page: Page) => {
    await page.goto(`${hub.baseURL}/settings?section=machines`);
    await expect(updateButton(page, "pirc")).toBeEnabled();
  };

  test("one machine: warns about its sessions, updates it and shows the new version", async ({ page }) => {
    pirc.running = ["busy.jsonl"];
    await open(page);
    await expect(row(page, "pirc")).toContainText("v0.0.1-beta.44");
    await expect(row(page, "pirc")).toContainText("Update available: v0.0.1-beta.99");

    await updateButton(page, "pirc").click();
    await expect(dialog(page)).toContainText("Running sessions that will be stopped on pirc: 1.");
    await dialog(page).getByRole("button", { name: "Cancel" }).click();
    expect(pirc.writes).toEqual([]);

    await updateButton(page, "pirc").click();
    await dialog(page).getByRole("button", { name: "Update", exact: true }).click();
    await expect(result(page, "pirc")).toHaveText("Updated to v0.0.1-beta.99.", { timeout: 20_000 });
    await expect(row(page, "pirc")).toContainText("Up to date");
    await expect(updateButton(page, "pirc")).toHaveCount(0);
    expect(pirc.writes).toEqual(["install", "restart"]);
    expect(work.writes).toEqual([]);

    await page.reload();
    await expect(result(page, "pirc")).toHaveText("Updated to v0.0.1-beta.99.");
  });

  test("a session that starts after the warning is not stopped", async ({ page }) => {
    pirc.onInstall = () => void (pirc.running = ["new.jsonl"]);
    await open(page);
    await updateButton(page, "pirc").click();
    await dialog(page).getByRole("button", { name: "Update", exact: true }).click();
    await expect(result(page, "pirc")).toContainText("is installed, but pi-web was not restarted", {
      timeout: 20_000,
    });
    expect(pirc.writes).toEqual(["install"]);
    expect(pirc.running).toEqual(["new.jsonl"]);
  });

  test("counts the open terminals, and does not end one opened meanwhile", async ({ page }) => {
    pirc.terminals = ["T1", "T2"];
    pirc.onInstall = () => void (pirc.terminals = ["T1", "T3"]);
    await open(page);
    await updateButton(page, "pirc").click();
    await expect(dialog(page)).toContainText("Open terminals that will be ended on pirc: 2.");
    await dialog(page).getByRole("button", { name: "Update", exact: true }).click();
    await expect(result(page, "pirc")).toContainText("a terminal was opened there meanwhile", {
      timeout: 20_000,
    });
    expect(pirc.writes).toEqual(["install"]);

    // Its version does not report terminals.
    await updateButton(page, "work").click();
    await expect(dialog(page)).toContainText("pi-web restarts after the update.");
    await expect(dialog(page)).not.toContainText(/terminal/i);
  });

  test("Update all stops at the first failure and keeps the rest running", async ({ page }) => {
    pirc.installError = "update failed: npm ran out of disk space";
    await open(page);
    await page.locator("[data-machines-update-all]").click();
    await expect(dialog(page)).toContainText("In this order: pirc, work.");
    await dialog(page).getByRole("button", { name: "Update all" }).click();
    await expect(result(page, "pirc")).toContainText("npm ran out of disk space", { timeout: 20_000 });
    await expect(result(page, "work")).toHaveText("Not updated, because an earlier machine failed.");
    expect(work.writes).toEqual([]);

    pirc.installError = "";
    await page.locator("[data-machines-update-all]").click();
    await dialog(page).getByRole("button", { name: "Update all" }).click();
    await expect(result(page, "work")).toHaveText("Updated to v0.0.1-beta.99.", { timeout: 30_000 });
    await expect(result(page, "pirc")).toHaveText("Updated to v0.0.1-beta.99.");
  });

  test("a second tab follows the same update", async ({ page }) => {
    let finishInstall = () => {};
    pirc.onInstall = () => new Promise<void>((resolve) => (finishInstall = resolve));
    await open(page);
    const second = await page.context().newPage();
    await open(second);
    await updateButton(second, "pirc").click();
    await expect(dialog(second)).toBeVisible();

    await updateButton(page, "pirc").click();
    await dialog(page).getByRole("button", { name: "Update", exact: true }).click();
    await expect(result(page, "pirc")).toContainText("Installing");
    await dialog(second).getByRole("button", { name: "Update", exact: true }).click();
    await expect(result(second, "pirc")).toContainText("Installing");
    await expect(updateButton(second, "work")).toBeDisabled();

    finishInstall();
    for (const tab of [page, second]) {
      await expect(result(tab, "pirc")).toHaveText("Updated to v0.0.1-beta.99.", { timeout: 20_000 });
    }
    expect(pirc.writes).toEqual(["install", "restart"]);
  });

  test("the proxy still refuses to update a machine", async () => {
    for (const path of ["/api/update", "/api/check-update"]) {
      const refused = await api(hub, HUB_TOKEN, `/m/pirc${path}`, { method: "POST" });
      expect(refused.status, path).toBe(403);
      expect((await refused.json()).code, path).toBe("machine_path_forbidden");
    }
    expect(pirc.writes).toEqual([]);
  });

  test("the proxy restarts only the machine that is named, and only for a signed-in request", async () => {
    const restart = (token: string) => api(hub, token, "/m/pirc/api/restart", { method: "POST" });
    expect((await restart("")).status).toBe(401);
    expect(pirc.writes).toEqual([]);
    expect((await restart(HUB_TOKEN)).status).toBe(200);
    expect(pirc.writes).toEqual(["restart"]);
    expect(work.writes).toEqual([]);
  });
});
