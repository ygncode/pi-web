import { rmSync } from "node:fs";
import { test, expect } from "../lib/test";
import { startServer, stopServer, type StartedServer } from "../lib/server";

// The greeting is remembered server-wide, so it runs on a private pi-web
// instance instead of the one every other spec shares.

const SEEN_KEY = "pi-web:v1:greetings:seen";

async function postSettings(server: StartedServer, settings: Record<string, string>) {
  const res = await fetch(`${server.baseURL}/api/settings`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ settings }),
  });
  if (!res.ok) throw new Error(`POST /api/settings: HTTP ${res.status}`);
}

async function seenGreeting(server: StartedServer) {
  const { settings } = await (await fetch(`${server.baseURL}/api/settings`)).json();
  return settings[SEEN_KEY];
}

test.describe.serial("seasonal greeting", () => {
  let server: StartedServer;

  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "Desktop Chrome", "runs a private server; run once");
  });

  test.beforeAll(async ({}, testInfo) => {
    if (testInfo.project.name !== "Desktop Chrome") return;
    server = await startServer("agent-greeting");
    await postSettings(server, {
      "pi-web:v1:cat:enabled": "false",
      "pi-web:v1:auto-title:enabled": "false",
    });
  });

  test.afterAll(() => {
    if (!server) return;
    stopServer(server.child.pid!);
    rmSync(server.agentDir, { recursive: true, force: true });
  });

  test("stays away outside its dates", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-12-31T22:00:00"));
    await page.goto(`${server.baseURL}/`);
    await expect(page.locator("#content")).toBeVisible();
    await expect(page.locator(".seasonal-greeting")).toHaveCount(0);
    expect(await seenGreeting(server)).toBe("");
  });

  test("greets once on New Year, leaves on a key, and does not come back", async ({
    page,
    browser,
  }) => {
    await page.clock.setFixedTime(new Date("2027-01-01T09:00:00"));
    await page.goto(`${server.baseURL}/`);
    const greeting = page.locator(".seasonal-greeting");
    await expect(greeting).toContainText("Happy New Year 2027!");
    await expect.poll(() => seenGreeting(server)).toBe("new-year-2027");

    await page.keyboard.press("Shift");
    await expect(greeting).toHaveCount(0);

    // Another browser on the same pi-web: the server remembers.
    const other = await browser.newContext();
    const otherPage = await other.newPage();
    await otherPage.clock.setFixedTime(new Date("2027-01-02T09:00:00"));
    await otherPage.goto(`${server.baseURL}/`);
    await expect(otherPage.locator("#content")).toBeVisible();
    await expect(otherPage.locator(".seasonal-greeting")).toHaveCount(0);
    await other.close();
  });

  test("can be turned off in Settings", async ({ page }) => {
    await page.goto(`${server.baseURL}/settings?section=appearance`);
    const toggle = page.locator('[data-setting="pi-web:v1:greetings:enabled"]');
    await expect(toggle).toBeChecked();
    // The <input> is visually hidden; the wrapping label is the switch.
    await page.locator("label.settings-toggle").filter({ has: toggle }).click();
    await expect
      .poll(async () => {
        const { settings } = await (await fetch(`${server.baseURL}/api/settings`)).json();
        return settings["pi-web:v1:greetings:enabled"];
      })
      .toBe("false");

    await page.clock.setFixedTime(new Date("2028-01-01T09:00:00"));
    await page.goto(`${server.baseURL}/`);
    await expect(page.locator("#content")).toBeVisible();
    await expect(page.locator(".seasonal-greeting")).toHaveCount(0);
  });
});
