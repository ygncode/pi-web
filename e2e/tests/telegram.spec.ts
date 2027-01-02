import { statSync } from "node:fs";
import { join } from "node:path";
import { FAKE_TOKEN, startFakeTelegram, type FakeTelegram } from "../lib/fake-telegram";
import { launchServer, releasePort, reservePort, seedAgentDir, stopServerAndWait, type StartedServer } from "../lib/server";
import { expect, test } from "../lib/test";

test.describe("the Telegram bot", () => {
  let telegram: FakeTelegram;
  let server: StartedServer;

  test.beforeEach(async ({}, testInfo) => {
    telegram = await startFakeTelegram();
    const { agentDir } = seedAgentDir(`telegram-${testInfo.workerIndex}`);
    server = await launchServer(agentDir, await reservePort(), { env: { PI_WEB_TELEGRAM_API: telegram.url } });
    await fetch(`${server.baseURL}/api/settings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings: { "pi-web:v1:cat:enabled": "false", "pi-web:v1:greetings:enabled": "false" } }),
    });
  });

  test.afterEach(async () => {
    await stopServerAndWait(server);
    releasePort(server);
    telegram.close();
  });

  test("is set up, paired, answers its owner, and is removed", async ({ page }, testInfo) => {
    const shoot = async (name: string) => {
      const dir = process.env.TELEGRAM_SCREENSHOTS;
      if (dir) await page.screenshot({ path: join(dir, `${testInfo.project.name}-${name}.png`), fullPage: true });
    };
    await page.goto(`${server.baseURL}/settings?section=telegram`);
    await expect(page.locator("[data-telegram-warning]")).toBeVisible();
    await shoot("1-setup");
    await page.locator("[data-telegram-token]").fill("nonsense");
    await page.locator("[data-telegram-connect]").click();
    await expect(page.locator("[data-telegram-error]")).toContainText("This is not a token");
    await page.locator("[data-telegram-token]").fill(FAKE_TOKEN);
    await page.locator("[data-telegram-folder]").fill(join(server.agentDir, "work"));
    await page.locator("[data-telegram-connect]").click();
    await expect(page.locator("[data-telegram-state]")).toHaveText("Connected");
    await shoot("2-connected");
    const file = join(server.agentDir, "pi-web", "telegram.json");
    expect(statSync(file).mode & 0o777).toBe(0o600);

    await page.locator("[data-telegram-pair]").click();
    const code = (await page.locator("[data-telegram-code]").textContent())!;
    await expect(page.locator("[data-telegram-link]")).toHaveAttribute("href", `https://t.me/my_pi_bot?start=${code}`);
    await shoot("3-pairing");
    telegram.write(666, "/start");
    telegram.write(42, `/start ${code}`);
    await expect(page.locator("[data-telegram-owner]")).toContainText("Ann (@ann)");

    telegram.write(666, "let me in");
    telegram.write(42, "hello from the phone");
    await expect.poll(() => telegram.sent.length).toBe(2);
    expect(telegram.sent[1]).toContain("42: ");
    await expect(page.locator("[data-telegram-session]")).toBeVisible();
    await shoot("4-paired");
    await page.locator("[data-telegram-session]").click();
    await expect(page.locator("#messages")).toContainText("hello from the phone");
    await expect(page.locator("#messages")).not.toContainText("let me in");

    await page.goto(`${server.baseURL}/settings?section=telegram`);
    await page.locator("[data-telegram-remove]").click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Remove bot" }).click();
    await expect(page.locator("[data-telegram-warning]")).toBeVisible();
    expect(statSync(file, { throwIfNoEntry: false })).toBeUndefined();
  });
});
