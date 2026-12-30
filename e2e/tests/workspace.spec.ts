import {
  addRemote,
  api,
  HUB_TOKEN,
  openMachineMenu,
  removeTwoMachines,
  signIn,
  startTwoMachines,
  type TwoMachines,
} from "../lib/machines";
import { test, expect } from "../lib/test";

// Settings → Workspace names this pi-web's workspace; the machine menu shows the name.

let machines: TwoMachines;
test.beforeAll(async ({}, testInfo) => {
  machines = await startTwoMachines(`workspace-${testInfo.workerIndex}`);
  await addRemote(machines);
});
test.afterAll(() => removeTwoMachines(machines));

test("a name for the workspace is kept and shown in the machine menu", async ({ page }) => {
  const { hub } = machines;
  await signIn(page, hub);
  await page.goto(`${hub.baseURL}/settings?section=workspace`);
  const name = page.getByRole("textbox", { name: "Name" });
  await expect(name).toHaveAttribute("placeholder", "Personal");
  await name.fill("  Studio  ");
  await name.press("Tab");
  await expect(name).toHaveValue("Studio");
  expect(await (await api(hub, HUB_TOKEN, "/api/workspace")).json()).toEqual({ name: "Studio" });
  await page.reload();
  await expect(name).toHaveValue("Studio");

  await page.goto(hub.baseURL);
  await openMachineMenu(page);
  await expect(page.locator("[data-workspace-name]")).toHaveText("Studio");
  await expect(page.locator("[data-workspace-name]")).toBeInViewport({ ratio: 1 });
});
