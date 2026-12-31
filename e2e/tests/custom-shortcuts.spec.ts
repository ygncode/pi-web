import { rmSync } from "node:fs";
import { expect, test } from "../lib/test";
import { startServer, stopServer } from "../lib/server";

// Its own server: the setting is server-wide, and open pages follow it live.
test("a changed shortcut works at once, in other tabs and after a reload", async ({
  page,
  context,
}, testInfo) => {
  const server = await startServer(`agent-custom-shortcuts-${testInfo.testId}`);
  try {
    const session = `${server.baseURL}/session?id=demo.jsonl`;
    await page.goto(session);
    await expect(page.locator("#pi-chat-message")).toBeVisible();

    const settings = await context.newPage();
    await settings.goto(`${server.baseURL}/settings?section=shortcuts`);
    const row = settings.locator('[data-shortcut="open-shortcuts-help"]');
    const keys = row.locator(".settings-shortcut-keys");

    await keys.click();
    await settings.keyboard.press("Control+b");
    await expect(row.getByRole("alert")).toContainText("Toggle session sidebar");

    const saved = settings.waitForResponse(
      (r) => r.url().includes("/api/settings") && r.request().method() === "POST",
    );
    await settings.keyboard.press("Control+j");
    expect((await saved).ok()).toBeTruthy();
    await expect(keys).toContainText("J");
    await expect(row.getByRole("alert")).toHaveCount(0);

    const help = page.locator(".shortcuts-palette");
    await expect(async () => {
      await page.keyboard.press("Control+j");
      await expect(help).toBeVisible({ timeout: 500 });
    }).toPass();
    await expect(
      help.locator(".shortcuts-item", { hasText: "Toggle shortcuts help" }),
    ).toContainText("J");

    await settings.locator('[data-shortcut="focus-composer"] .settings-shortcut-keys').click();
    await settings.keyboard.press("Shift+Y");
    await expect(page.locator(".pi-chat-focus-shortcut")).toHaveText("Shift+Y to focus");

    await page.reload();
    await expect(page.locator("#pi-chat-message")).toBeVisible();
    await page.keyboard.press("Control+/");
    await expect(help).toHaveCount(0);
    await page.keyboard.press("Control+j");
    await expect(help).toBeVisible();

    await settings.reload();
    await row.locator(".settings-shortcut-reset").click();
    await expect(keys).toContainText("/");
    await expect(row.locator(".settings-shortcut-reset")).toHaveCount(0);
  } finally {
    stopServer(server.child.pid!);
    rmSync(server.agentDir, { recursive: true, force: true });
  }
});
