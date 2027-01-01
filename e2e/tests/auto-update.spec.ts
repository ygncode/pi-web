import type { Page } from "@playwright/test";
import { test, expect } from "../lib/test";

// Updates that pi-web makes by itself at night. No test server is a service, so the pages
// get stand-ins for its answers here; internal/server/auto_update_test.go has the rules.

// On WebKit the service worker hides requests from page.route().
test.use({ serviceWorkers: "block" });

const AT = "2027-01-05T19:10:00Z";
const OFF = { on: false, from: "02:00", until: "05:00", releaseHours: 12, idleMinutes: 30 };

async function answer(page: Page, status: object, notice?: object) {
  const sent: unknown[] = [];
  let current: object = status;
  let unread = notice;
  await page.route("**/api/auto-update", async (route) => {
    if (route.request().method() === "POST") {
      const body = route.request().postDataJSON();
      sent.push(body);
      if (body.read) unread = undefined;
      else current = { ...current, on: body.on, changedAt: AT, changedBy: "here" };
    }
    await route.fulfill({ json: current });
  });
  await page.route("**/api/version", (route) =>
    route.fulfill({
      json: { current: "v0.0.1-beta.63", latest: "0.0.1-beta.63", hasUpdate: false, autoUpdate: unread },
    }),
  );
  return sent;
}

test("automatic updates are switched on for this computer, and stay on", async ({ page }) => {
  const sent = await answer(page, OFF);
  await page.goto("/settings?section=machines");
  const row = page.locator("[data-auto-update]");
  const input = row.locator("[data-auto-update-switch]");
  await expect(row).toContainText("Between 02:00 and 05:00");
  await expect(input).not.toBeChecked();
  await row.locator(".slider").click();
  await expect(input).toBeChecked();
  expect(sent).toEqual([{ on: true }]);
  await page.reload();
  await expect(input).toBeChecked();
  await expect(row).toContainText("Switched on at this computer on");
});

test("a pi-web without a service says why it cannot update itself", async ({ page }) => {
  // The answer of the test server itself.
  await page.goto("/settings?section=machines");
  await expect(page.locator("[data-auto-update-problem]")).toContainText("Not available");
  await expect(page.locator("[data-auto-update-switch]")).toBeDisabled();
});

test("the notice that it is on by default counts once it is seen, and can switch it off", async ({ page }) => {
  const sent: unknown[] = [];
  let choice: object = { ...OFF, on: true, byDefault: true, tell: true };
  let told: object | undefined = { from: "02:00", until: "05:00" };
  await page.route("**/api/auto-update", async (route) => {
    if (route.request().method() === "POST") {
      const body = route.request().postDataJSON();
      sent.push(body);
      if (body.on === false) [choice, told] = [{ ...OFF, changedAt: AT, changedBy: "here" }, undefined];
    }
    await route.fulfill({ json: choice });
  });
  await page.route("**/api/version", (route) =>
    route.fulfill({ json: { current: "v0.0.1-beta.64", latest: "0.0.1-beta.64", autoUpdateDefault: told } }),
  );
  // Something lies over the whole page at first, as an open window does.
  await page.addInitScript(() => {
    addEventListener("DOMContentLoaded", () => {
      const cover = document.createElement("div");
      cover.id = "cover";
      cover.style.cssText = "position:fixed;inset:0;z-index:99999;background:#000";
      document.body.append(cover);
    }, { once: true });
  });
  await page.goto("/settings?section=machines");
  const notice = page.locator("[data-auto-update-default]");
  await notice.waitFor();
  await page.waitForTimeout(2500);
  expect(sent).toEqual([]);
  await page.evaluate(() => document.getElementById("cover")!.remove());
  await expect(notice).toBeInViewport({ ratio: 1 });
  await expect.poll(() => sent).toEqual([{ told: "shown" }]);
  await expect(page.locator("[data-auto-update-by-default]")).toBeVisible();
  await notice.locator("[data-auto-update-switch-off]").click();
  await expect(notice).toHaveCount(0);
  await expect(page.locator("[data-auto-update-switch]")).not.toBeChecked();
  await page.reload();
  await expect(page.locator("[data-auto-update]")).toContainText("Switched off at this computer");
  await expect(notice).toHaveCount(0);
});

for (const { result, title } of [
  { result: "updated", title: "pi-web updated itself to v0.0.1-beta.63" },
  { result: "rolled_back", title: "pi-web could not update itself to v0.0.1-beta.63" },
]) {
  test(`the notice after an automatic update is closed for good: ${result}`, async ({ page }) => {
    const last = { at: AT, from: "v0.0.1-beta.62", to: "0.0.1-beta.63", result };
    const sent = await answer(page, { ...OFF, on: true, last }, last);
    await page.goto("/settings?section=machines");
    const notice = page.locator("[data-auto-update-notice]");
    await expect(notice).toContainText(title);
    await expect(notice).toBeInViewport({ ratio: 1 });
    await notice.locator("[data-auto-update-close]").click();
    await expect(notice).toHaveCount(0);
    await expect.poll(() => sent).toEqual([{ read: AT }]);
    const asked = page.waitForResponse("**/api/version");
    await page.reload();
    await asked;
    await expect(page.locator("[data-auto-update]")).toBeVisible();
    await expect(notice).toHaveCount(0);
  });
}
