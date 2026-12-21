import { rmSync } from "node:fs";
import { test, expect } from "../lib/test";
import { startServer, stopServer, type StartedServer } from "../lib/server";

// What opening pi-web shows is a server-wide setting, so these run against a
// private pi-web instance instead of the shared server every other spec reads.
const HOME_VIEW = "pi-web:v1:home-view";

let server: StartedServer;

async function postSettings(settings: Record<string, string>) {
  const res = await fetch(`${server.baseURL}/api/settings`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ settings }),
  });
  if (!res.ok) throw new Error(`POST /api/settings: HTTP ${res.status}`);
}

test.describe.serial("home view", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(
      testInfo.project.name !== "Desktop Chrome",
      "runs a private server and mutates its global home view; run once",
    );
  });

  test.beforeAll(async ({}, testInfo) => {
    if (testInfo.project.name !== "Desktop Chrome") return;
    server = await startServer("agent-home-view");
    await postSettings({
      "pi-web:v1:cat:enabled": "false",
      "pi-web:v1:auto-title:enabled": "false",
    });
  });

  test.afterAll(() => {
    if (!server) return;
    stopServer(server.child.pid!);
    rmSync(server.agentDir, { recursive: true, force: true });
  });

  test.beforeEach(async () => {
    // Back to first run: the setting is unset until the user chooses.
    if (server) await postSettings({ [HOME_VIEW]: "" });
  });

  test("first run asks, and choosing the list keeps opening the list", async ({
    page,
  }) => {
    await page.goto(`${server.baseURL}/`);
    const chooser = page.locator("[data-home-view-chooser]");
    await expect(chooser).toBeVisible();

    await chooser.locator('[data-home-view="list"]').click();
    await expect(chooser).toBeHidden();

    await page.goto(`${server.baseURL}/`);
    await expect(page).toHaveURL(`${server.baseURL}/`);
    await expect(page.locator("[data-sessions-content]")).toBeVisible();
    await expect(page.locator("[data-home-view-chooser]")).toBeHidden();
  });

  test("choosing the latest session opens it now and on every later visit", async ({
    page,
  }) => {
    await page.goto(`${server.baseURL}/`);
    const chooser = page.locator("[data-home-view-chooser]");
    await expect(chooser).toBeVisible();

    await chooser.locator('[data-home-view="session"]').click();
    await expect(page).toHaveURL(/\/session\?id=/);
    const latest = page.url();

    // A fresh visit to "/" is redirected by the server to the same session.
    await page.goto(`${server.baseURL}/`);
    await expect(page).toHaveURL(latest);
    await expect(page.locator("#messages")).toBeVisible();

    // The header's Sessions link still shows the list, and a reload stays there.
    await page.locator(".session-header-back").click();
    await expect(page.locator("[data-sessions-content]")).toBeVisible();
    await expect(page).toHaveURL(`${server.baseURL}/?view=list`);
    await page.reload();
    await expect(page).toHaveURL(`${server.baseURL}/?view=list`);
    await expect(page.locator("[data-sessions-content]")).toBeVisible();
  });

  test("Settings changes what opening pi-web shows", async ({ page }) => {
    await postSettings({ [HOME_VIEW]: "list" });
    await page.goto(`${server.baseURL}/settings?section=sessionsList`);
    const select = page.locator(`[data-setting="${HOME_VIEW}"]`);
    await expect(select).toHaveValue("list");

    const saved = page.waitForResponse(
      (r) =>
        r.url().endsWith("/api/settings") && r.request().method() === "POST",
    );
    await select.selectOption("session");
    await saved;

    await page.goto(`${server.baseURL}/`);
    await expect(page).toHaveURL(/\/session\?id=/);
  });
});
