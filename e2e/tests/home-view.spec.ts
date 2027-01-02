import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, expect } from "../lib/test";
import { startServer, stopServer, type StartedServer } from "../lib/server";

// See "Back and forward in WebKit" in docs/dev/e2e-testing.md.
test.use({ serviceWorkers: "block" });

// "/" opens the most recently active session on a device that has not used one yet
// (see reopen.spec.ts for one that has); with no session at all it shows the
// first-session onboarding. Both run against private pi-web instances: one
// seeded with the fixtures, one with an empty sessions dir.

async function postSettings(server: StartedServer, settings: Record<string, string>) {
  const res = await fetch(`${server.baseURL}/api/settings`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ settings }),
  });
  if (!res.ok) throw new Error(`POST /api/settings: HTTP ${res.status}`);
}

const quietSettings = {
  "pi-web:v1:cat:enabled": "false",
  "pi-web:v1:auto-title:enabled": "false",
};

test.describe.serial("opening pi-web", () => {
  let seeded: StartedServer;
  let empty: StartedServer;

  test.beforeEach(({}, testInfo) => {
    test.skip(
      testInfo.project.name !== "Desktop Chrome",
      "runs private servers; run once",
    );
  });

  test.beforeAll(async ({}, testInfo) => {
    if (testInfo.project.name !== "Desktop Chrome") return;
    seeded = await startServer("agent-home-seeded");
    empty = await startServer("agent-home-empty", { withFixtures: false });
    await postSettings(seeded, quietSettings);
    await postSettings(empty, quietSettings);
  });

  test.afterAll(() => {
    for (const server of [seeded, empty]) {
      if (!server) continue;
      stopServer(server.child.pid!);
      rmSync(server.agentDir, { recursive: true, force: true });
    }
  });

  test("opens the latest session, and in-app '/' never leaves a list behind", async ({
    page,
  }) => {
    const { sessions } = await (
      await fetch(`${seeded.baseURL}/api/sessions`)
    ).json();
    expect(sessions.length).toBeGreaterThan(1);
    // /api/sessions summaries serialize the id as "ID".
    const idOf = (session: { ID?: string; id?: string }) =>
      session.ID ?? session.id ?? "";
    const latest = `${seeded.baseURL}/session?id=${encodeURIComponent(idOf(sessions[0]))}`;
    const other = `${seeded.baseURL}/session?id=${encodeURIComponent(idOf(sessions[1]))}`;

    await page.goto(`${seeded.baseURL}/`);
    await expect(page).toHaveURL(latest);
    await expect(page.locator("#messages")).toBeVisible();
    await expect(page.locator("#sidebar")).toBeVisible();

    // No list to go back to: the header has no "← Sessions" link.
    await page.goto(other);
    await expect(page.locator("#messages")).toBeVisible();
    await expect(
      page.locator(".session-header-bar .session-header-back"),
    ).toHaveCount(0);

    // In-app navigation to "/" opens the latest session; Back returns to where
    // you were.
    await page.evaluate(() => window.history.pushState({}, "", "/"));
    await expect(page).toHaveURL(latest);
    await page.goBack();
    await expect(page).toHaveURL(other);
  });

  test("first run shows the onboarding and starts the first session", async ({
    page,
  }) => {
    await page.goto(`${empty.baseURL}/`);
    await expect(page).toHaveURL(`${empty.baseURL}/`);
    const onboarding = page.locator("[data-session-onboarding]");
    await expect(onboarding).toBeVisible();
    await expect(page.locator("#sidebar")).toBeVisible();

    const folder = mkdtempSync(join(tmpdir(), "pi-web-e2e-first-"));
    await page.locator("#onboardingPath").fill(folder);
    await page.locator("[data-onboarding-create]").click();

    await expect(page).toHaveURL(/\/session\?id=/);
    await expect(onboarding).toHaveCount(0);

    // From now on "/" opens that session.
    const first = page.url();
    await page.goto(`${empty.baseURL}/`);
    await expect(page).toHaveURL(first);
  });
});
