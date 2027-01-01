import type { Page } from "@playwright/test";
import { testWithOwnServer as test, expect, collapseScratchpad } from "../lib/test";
import {
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeSession,
} from "../lib/sessions";

// The cat is off on the shared server: it would take the clicks of every other test. These
// tests have a server of their own, where it is on. The break is forced with the
// controller's skipToBreak() instead of waiting for the focus timer.

async function turnCatOn(page: Page, baseURL: string, settings: Record<string, string>) {
  const values = { "pi-web:v1:cat:enabled": "true", ...settings };
  const saved = await page.request.post(`${baseURL}/api/settings`, { data: { settings: values } });
  expect(saved.ok()).toBe(true);
  // The page reads these before the server answers.
  await page.addInitScript((known) => {
    for (const [key, value] of Object.entries(known)) localStorage.setItem(key, value);
  }, values);
}

test.describe("cat gatekeeper", () => {
  test("skip-to-break shows the enforced break overlay with a countdown", async ({
    page,
    sessionsDir,
    ownServer,
  }, testInfo) => {
    const cwd = realWorkingDir();
    const { entries } = buildSession({ cwd });
    const id = writeSession(sessionsDir, uniqueSessionName(testInfo, "cat"), entries);

    // Pin the browser clock to a non-bedtime hour. The gatekeeper's bedtime
    // "sleep" overlay (default 23:00–07:00, read from the live Date.now()) would
    // otherwise pre-empt skip-to-break whenever CI runs during that window. Use
    // setFixedTime (not install) so the app's other timers keep running.
    await page.clock.setFixedTime(new Date("2026-06-08T12:00:00"));

    await turnCatOn(page, ownServer.baseURL, {
      "pi-web:v1:cat:focus-min": "25",
      "pi-web:v1:cat:break-min": "5",
      // Equal times are no night at all: no run can begin with the sleep overlay.
      "pi-web:v1:cat:bedtime": "07:00",
      "pi-web:v1:cat:wakeup": "07:00",
    });

    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(id)}`);

    // Wait until the controller is wired, then force the break overlay.
    await expect
      .poll(() => page.evaluate(() => typeof window.__piCatGatekeeper?.skipToBreak === "function"))
      .toBe(true);
    await page.evaluate(() => window.__piCatGatekeeper.skipToBreak());

    const overlay = page.locator("#cat-gatekeeper-overlay");
    await expect(overlay).toHaveClass(/cat-overlay--break/);
    await expect(overlay).toHaveClass(/visible/);
    await expect(overlay.locator(".cat-timer")).toHaveText(/\d\d:\d\d/);

    // Status text reflects the break phase.
    const status = await page.evaluate(() => window.__piCatGatekeeper.getStatusText());
    expect(status).toMatch(/break/i);
  });

  test("the night cat leaves at the wake-up time without a reload", async ({ page, sessionsDir, ownServer }, testInfo) => {
    const { entries } = buildSession({ cwd: realWorkingDir() });
    const id = writeSession(sessionsDir, uniqueSessionName(testInfo, "cat-night"), entries);
    await turnCatOn(page, ownServer.baseURL, {
      "pi-web:v1:cat:bedtime": "23:00",
      "pi-web:v1:cat:wakeup": "07:00",
      "pi-web:v1:cat:sleep-min": "1",
    });
    // Only the clock moves; the page's own one-second timer notices.
    await page.clock.setFixedTime(new Date("2026-06-08T23:30:00"));

    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    const overlay = page.locator("#cat-gatekeeper-overlay");
    await expect(overlay).toHaveClass(/visible/);
    await page.clock.setFixedTime(new Date("2026-06-09T06:59:00"));
    await expect(overlay).toHaveClass(/cat-overlay--locked/);

    await page.clock.setFixedTime(new Date("2026-06-09T07:00:00"));
    await expect(overlay).not.toHaveClass(/visible/);
    await page.locator("#pi-chat-message").click();
    await page.keyboard.type("good morning");
    await expect(page.locator("#pi-chat-message")).toHaveValue("good morning");

    await page.clock.setFixedTime(new Date("2026-06-09T23:00:00"));
    await expect(overlay).toHaveClass(/visible/);
  });
});
