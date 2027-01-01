import type { Page } from "@playwright/test";
import {
  addRemote,
  api,
  HUB_TOKEN,
  REMOTE_TOKEN,
  removeTwoMachines,
  signIn,
  startTwoMachines,
  type TwoMachines,
} from "../lib/machines";
import { watchForSaved } from "../lib/saved-hint";
import { expect, test } from "../lib/test";

// Settings and Schedules as the piremotecontrol website shows them right after the first
// computer was added: no machine in the address. The hub plays the website, which has no
// settings of a machine itself. The machine is a real pi-web behind the real proxy.

test.use({ serviceWorkers: "block" });

const AUTO_TITLE = "pi-web:v1:auto-title:enabled";
let machines: TwoMachines;

test.beforeEach(async ({}, info) => {
  machines = await startTwoMachines(`website-settings-${info.workerIndex}`);
  await addRemote(machines);
});
test.afterEach(async ({ page }) => {
  // The page may still be asking for the machines, which then fails without the servers.
  await page.unrouteAll({ behavior: "ignoreErrors" });
  await removeTwoMachines(machines);
});

async function actAsWebsite(page: Page, { withMachine = true } = {}) {
  await signIn(page, machines.hub);
  await page.route(
    (address) => ["/settings", "/schedules"].includes(address.pathname),
    async (route) => {
      const response = await route.fetch();
      const meta = '<head><meta name="pi-web-service" content="1">';
      await route.fulfill({
        response,
        body: (await response.text()).replace("<head>", meta),
      });
    },
  );
  await page.route(
    (address) => address.pathname === "/api/machines",
    async (route) => {
      const { machines: listed } = await (await route.fetch()).json();
      await route.fulfill({ json: { self: null, machines: withMachine ? listed : [] } });
    },
  );
  for (const path of ["default-model", "mcp-servers", "models", "schedules"]) {
    await page.route(
      (address) => address.pathname === `/api/${path}`,
      (route) => route.fulfill({ status: 404, json: { error: "not found" } }),
    );
  }
}

const autoTitleOf = async (server: TwoMachines["hub"], token: string) =>
  (await (await api(server, token, "/api/settings")).json()).settings[AUTO_TITLE];

test("the only machine gets what is changed, and it is still so after a reload", async ({
  page,
}) => {
  await actAsWebsite(page);
  const { hub, remote } = machines;
  const hubBefore = await autoTitleOf(hub, HUB_TOKEN);
  await page.goto(`${hub.baseURL}/settings?section=sessionTitles`);
  const toggle = page.locator(`[data-setting="${AUTO_TITLE}"]`);
  await expect(toggle).toBeAttached();
  const wasOn = await toggle.isChecked();
  expect(String(wasOn)).toBe((await autoTitleOf(remote, REMOTE_TOKEN)) ?? "false");
  const wasSaved = await watchForSaved(page);
  await page.locator(".settings-toggle", { has: toggle }).click();
  await wasSaved();
  expect(await autoTitleOf(remote, REMOTE_TOKEN)).toBe(String(!wasOn));
  expect(await autoTitleOf(hub, HUB_TOKEN)).toBe(hubBefore);
  await page.reload();
  await expect(toggle).toBeChecked({ checked: !wasOn });

  for (const section of ["defaultModel", "mcpServers", "schedules"]) {
    await page.goto(`${hub.baseURL}/settings?section=${section}`);
    await expect(page.locator(".settings-pane .settings-section, .sched-empty")).toBeVisible();
    await expect(page.locator(".settings-pane")).not.toContainText("not found");
  }
});

test("a schedule is made on the only machine", async ({ page }) => {
  await actAsWebsite(page);
  await page.goto(`${machines.hub.baseURL}/schedules`);
  await page.locator(".sched-empty button").click();
  await page.getByTestId("schedule-name").fill("Nightly");
  await page.getByTestId("schedule-instructions").fill("Look at the tests");
  await page.getByTestId("schedule-save").click();
  await expect(page.getByTestId("schedule-card")).toContainText("Nightly");
  const { schedules } = await (await api(machines.remote, REMOTE_TOKEN, "/api/schedules")).json();
  expect(schedules).toHaveLength(1);
});

test("without a machine, both pages lead to adding one", async ({ page }) => {
  await actAsWebsite(page, { withMachine: false });
  for (const path of ["/settings?section=machineOptions", "/schedules"]) {
    await page.goto(machines.hub.baseURL + path);
    const add = page.locator("[data-machine-needed-add]");
    await expect(add).toBeInViewport({ ratio: 1 });
    await add.click();
    await expect(page.locator("[data-service-machines]")).toBeVisible();
  }
});
