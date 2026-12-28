import { test, expect, collapseScratchpad } from "../lib/test";
import {
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeSession,
} from "../lib/sessions";

// The Cat Gatekeeper is disabled server-side for the whole suite (it would block
// input in every other test). To exercise it we enable it PAGE-LOCALLY: intercept
// the settings GET so hydration keeps it on without touching the shared server
// store, and seed localStorage for the synchronous pre-hydration read. The break
// is forced via the controller's skipToBreak() so we don't wait out the focus
// timer.

test.describe("cat gatekeeper", () => {
  test("skip-to-break shows the enforced break overlay with a countdown", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const cwd = realWorkingDir();
    const { entries } = buildSession({ cwd });
    const id = writeSession(sessionsDir, uniqueSessionName(testInfo, "cat"), entries);

    // Pin the browser clock to a non-bedtime hour. The gatekeeper's bedtime
    // "sleep" overlay (default 23:00–07:00, read from the live Date.now()) would
    // otherwise pre-empt skip-to-break whenever CI runs during that window. Use
    // setFixedTime (not install) so the app's other timers keep running.
    await page.clock.setFixedTime(new Date("2026-06-08T12:00:00"));

    await page.route("**/api/settings", async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({
          json: {
            settings: {
              "pi-web:v1:cat:enabled": "true",
              "pi-web:v1:cat:focus-min": "25",
              "pi-web:v1:cat:break-min": "5",
              // Equal bedtime/wakeup = zero-width sleep window, so the gatekeeper
              // never enters bedtime mode. Otherwise a run during 23:00–07:00
              // (the default window) shows the sleep overlay and skip-to-break,
              // which only fires in the focus phase, can't open the break.
              "pi-web:v1:cat:bedtime": "07:00",
              "pi-web:v1:cat:wakeup": "07:00",
            },
          },
        });
      } else {
        await route.fulfill({ json: { ok: true } });
      }
    });
    await page.addInitScript(() => {
      try {
        localStorage.setItem("pi-web:v1:cat:enabled", "true");
        // Mirror the zero-width sleep window for the synchronous pre-hydration
        // read so the controller's first tick never enters bedtime mode.
        localStorage.setItem("pi-web:v1:cat:bedtime", "07:00");
        localStorage.setItem("pi-web:v1:cat:wakeup", "07:00");
      } catch {
        /* ignore */
      }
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

  test("the night cat leaves at the wake-up time without a reload", async ({ page, sessionsDir }, testInfo) => {
    const { entries } = buildSession({ cwd: realWorkingDir() });
    const id = writeSession(sessionsDir, uniqueSessionName(testInfo, "cat-night"), entries);
    const settings = {
      "pi-web:v1:cat:enabled": "true",
      "pi-web:v1:cat:bedtime": "23:00",
      "pi-web:v1:cat:wakeup": "07:00",
      "pi-web:v1:cat:sleep-min": "1",
    };
    await page.route("**/api/settings", (route) =>
      route.fulfill({ json: route.request().method() === "GET" ? { settings } : { ok: true } }),
    );
    await page.addInitScript((values) => {
      for (const [key, value] of Object.entries(values)) localStorage.setItem(key, value);
    }, settings);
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
