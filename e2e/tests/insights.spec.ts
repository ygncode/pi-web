import { mkdirSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { buildSession, uniqueSessionName, writeSession } from "../lib/sessions";
import { openCommandMenu, testWithOwnServer as test, expect } from "../lib/test";

function inventedSession(model: string, output: number, cost: number) {
  const { entries } = buildSession({ cwd: "/home/user/recipe-box", modelId: model });
  const answer = entries.at(-1) as { message: Record<string, unknown> };
  answer.message.model = model;
  answer.message.provider = "anthropic";
  answer.message.usage = { input: 0, output, cacheRead: 0, cacheWrite: 0, cost: { total: cost } };
  return entries;
}

test.describe("insights", () => {
  test("add up the sessions of this computer", async ({ page, sessionsDir }, testInfo) => {
    const live = uniqueSessionName(testInfo, "live");
    const old = uniqueSessionName(testInfo, "old");
    writeSession(sessionsDir, live, inventedSession("large-model", 3_000_000, 30));
    writeSession(sessionsDir, old, inventedSession("small-model", 1_000_000, 50));
    const archived = join(sessionsDir, "..", "archives", "--home-user-recipe-box--", old);
    mkdirSync(dirname(archived), { recursive: true });
    renameSync(join(sessionsDir, "--home-user-demo-project--", old), archived);

    const requests: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("/api/insights")) requests.push(request.url());
    });
    await page.goto(`/session?id=${live}`);
    await expect(page.locator("#pi-chat-composer")).toBeVisible();
    await openCommandMenu(page, 'a[href="/insights"]');
    await expect(page).toHaveURL(/\/insights$/);
    await page.getByRole("button", { name: "7 days" }).click();

    const figure = (name: string) =>
      page.locator(".insights-figures button").filter({ hasText: name });
    await expect(figure("Tokens")).toContainText("4M");
    await expect(figure("Estimated cost")).toContainText("$80.00");
    const firstModel = page.locator(".insights-bars").first().locator("li").first();
    await expect(firstModel).toContainText("large-model");
    await figure("Estimated cost").click();
    await expect(firstModel).toContainText("small-model");

    // The first day had nothing; a tap shows that, and it stays.
    const readout = page.locator(".insights-readout").first();
    await expect(readout).toContainText("Highest");
    const firstDay = page.locator(".insights-column").first();
    if (testInfo.project.use.hasTouch) await firstDay.tap();
    else await firstDay.hover();
    await expect(readout).toContainText("$0.00");
    await expect(readout).not.toContainText("Highest");

    // Every part fits, also on a phone.
    const width = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.clientWidth,
    ]);
    expect(width[0]).toBeLessThanOrEqual(width[1]);

    await page.locator(".insights-sessions a").first().click();
    await expect(page).toHaveURL(new RegExp(`id=${live}`));
    expect(requests).toHaveLength(2);
  });
});
