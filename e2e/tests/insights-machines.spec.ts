import { appendFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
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
import { stopServerAndWait } from "../lib/server";
import { expect, test } from "../lib/test";

let machines: TwoMachines;

/** A session with one answer of so many tokens. */
function seedUse(sessionsDir: string, title: string, output: number) {
  seedSession(sessionsDir, "use.jsonl", "/home/user/secret-project", title);
  const folder = readdirSync(sessionsDir)[0];
  const usage = { input: 0, output, cacheRead: 0, cacheWrite: 0, cost: { total: 1 } };
  const answer = { role: "assistant", provider: "acme", model: "large-model", content: [], usage };
  const entry = { type: "message", id: "use", timestamp: new Date().toISOString(), message: answer };
  appendFileSync(join(sessionsDir, folder, "use.jsonl"), JSON.stringify(entry) + "\n");
}

test.beforeEach(async ({}, info) => {
  machines = await startTwoMachines(`insights-${info.workerIndex}`, {
    hub: (dir) => seedUse(dir, "Session of the hub", 3_000_000),
    remote: (dir) => seedUse(dir, "Session of the remote", 1_000_000),
  });
  await addRemote(machines);
});
test.afterEach(() => removeTwoMachines(machines));

test("all machines are added up, and one that is off is named", async ({ page }) => {
  const { hub } = machines;
  // The other machine sends totals and nothing that names a project or session.
  const totals = await api(hub, HUB_TOKEN, "/m/pirc/api/insights/totals?days=7");
  const answer = await totals.text();
  expect(totals.ok).toBe(true);
  expect(answer).toContain("large-model");
  expect(answer).not.toMatch(/secret-project|Session of the remote|use\.jsonl/);
  expect((await api(hub, HUB_TOKEN, "/m/pirc/api/insights?days=7")).status).toBe(403);

  await signIn(page, hub);
  const asked: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.includes("insights")) asked.push(pathname);
  });
  await page.goto(`${hub.baseURL}/insights`);
  const tokens = page.locator(".insights-figure-value").first();
  await expect(tokens).toHaveText("4M");
  const rows = page.locator(".insights-bars").nth(1).locator("li");
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(1)).toContainText("pirc");
  await expect(rows.nth(1)).toContainText("1M");
  const width = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(width[0]).toBeLessThanOrEqual(width[1]);

  // The button has the name of the hub's computer.
  await page.locator(".insights-choice").nth(1).getByRole("button").first().click();
  await expect(tokens).toHaveText("3M");
  await expect(page.getByText("Session of the hub")).toBeVisible();
  expect(asked.filter((path) => path !== "/insights").sort()).toEqual([
    "/api/insights",
    "/m/pirc/api/insights/totals",
  ]);

  await stopServerAndWait(machines.remote);
  await page.getByRole("button", { name: "All machines" }).click();
  await page.getByRole("button", { name: "7 days" }).click();
  await expect(page.locator(".insights-missing")).toContainText("pirc (Offline)");
  await expect(tokens).toHaveText("3M");
  // Also for the period for which it had answered before it was off.
  await page.getByRole("button", { name: "30 days" }).click();
  await expect(page.locator(".insights-missing")).toContainText("pirc (Offline)");
  await expect(tokens).toHaveText("3M");
});
