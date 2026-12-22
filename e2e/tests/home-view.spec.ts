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
  });

  test("with the latest session chosen, the list is never shown", async ({
    page,
  }) => {
    await postSettings({ [HOME_VIEW]: "session" });
    const { sessions } = await (
      await fetch(`${server.baseURL}/api/sessions`)
    ).json();
    expect(sessions.length).toBeGreaterThan(1);
    // /api/sessions summaries serialize the id as "ID".
    const idOf = (session: { ID?: string; id?: string }) =>
      session.ID ?? session.id ?? "";
    const latest = `${server.baseURL}/session?id=${encodeURIComponent(idOf(sessions[0]))}`;
    const other = `${server.baseURL}/session?id=${encodeURIComponent(idOf(sessions[1]))}`;
    const list = page.locator("[data-sessions-content]");

    // There is no list to go back to, so the header has no "← Sessions" link.
    await page.goto(other);
    await expect(page.locator("#messages")).toBeVisible();
    await expect(
      page.locator(".session-header-bar .session-header-back"),
    ).toHaveCount(0);

    // Any in-app navigation to "/" opens the latest session instead, and Back
    // returns to where you were rather than to the list.
    await page.evaluate(() => window.history.pushState({}, "", "/"));
    await expect(page).toHaveURL(latest);
    await expect(list).toHaveCount(0);
    await page.goBack();
    await expect(page).toHaveURL(other);
    await expect(list).toHaveCount(0);
  });

  test("with the list chosen, the header links back to it", async ({
    page,
  }) => {
    await postSettings({ [HOME_VIEW]: "list" });
    const { sessions } = await (
      await fetch(`${server.baseURL}/api/sessions`)
    ).json();
    const id = sessions[0].ID ?? sessions[0].id;
    await page.goto(`${server.baseURL}/session?id=${encodeURIComponent(id)}`);
    await expect(page.locator("#messages")).toBeVisible();

    await page.locator(".session-header-bar .session-header-back").click();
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
