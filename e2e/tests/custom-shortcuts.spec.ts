import { rmSync } from "node:fs";
import { expect, test } from "../lib/test";
import { startServer, stopServer } from "../lib/server";

// On WebKit, requests of a page with a service worker go past page.route().
test.use({ serviceWorkers: "block" });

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

for (const first of ["slow", "failed"] as const) {
  test(`a ${first} answer of the server does not cost the other shortcuts`, async ({
    page,
  }, testInfo) => {
    const server = await startServer(`agent-shortcuts-${first}-${testInfo.testId}`);
    const api = `${server.baseURL}/api/settings`;
    const key = "pi-web:v1:shortcuts";
    const before = { "open-palette": "mod+j", "toggle-sidebar": "mod+u" };
    try {
      await page.request.post(api, { data: { settings: { [key]: JSON.stringify(before) } } });

      let isHeld = true;
      let letGo = () => {};
      const held = new Promise<void>((resolve) => (letGo = resolve));
      await page.route("**/api/settings", async (route) => {
        if (route.request().method() !== "GET" || !isHeld) return route.continue();
        if (first === "failed") return route.fulfill({ status: 503, body: "" });
        await held;
        await route.continue();
      });

      await page.goto(`${server.baseURL}/settings?section=shortcuts`);
      const keys = page.locator('[data-shortcut="open-settings"] .settings-shortcut-keys');
      const palette = page.locator('[data-shortcut="open-palette"] .settings-shortcut-keys');
      const retry = page.locator("[data-shortcuts-retry]");
      await expect(keys).toBeDisabled();
      if (first === "failed") await expect(retry).toBeVisible();

      isHeld = false;
      letGo();
      if (first === "failed") await retry.click();
      await expect(keys).toBeEnabled();
      await expect(retry).toHaveCount(0);
      await expect(palette).toContainText("J");

      await keys.click();
      await page.keyboard.press("Control+m");
      await expect
        .poll(async () => JSON.parse((await (await page.request.get(api)).json()).settings[key]))
        .toEqual({ ...before, "open-settings": "mod+m" });

      // The next start knows them from this browser, before the server answers.
      isHeld = true;
      await page.route("**/api/settings", (route) => route.abort());
      await page.reload();
      await expect(palette).toContainText("J");
      await expect(palette).toBeDisabled();
    } finally {
      stopServer(server.child.pid!);
      rmSync(server.agentDir, { recursive: true, force: true });
    }
  });
}
