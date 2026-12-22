import type { Page } from "@playwright/test";
import { test, expect } from "../lib/test";

// With an update waiting, the Version row shows "v0.0.1-beta.39 → v0.0.1-beta.40".
// That status must stay to the right of the "Version" label, never drawn over it,
// in the index menu (desktop popover and mobile sheet) and the session menu.
async function pinUpdateAvailable(page: Page) {
  await page.route("**/api/version", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        current: "v0.0.1-beta.39",
        latest: "v0.0.1-beta.40",
        hasUpdate: true,
        isDev: false,
        checkedAt: new Date().toISOString(),
      }),
    });
  });
}

async function expectNoOverlap(page: Page, rowSelector: string) {
  const row = page.locator(rowSelector);
  await expect(row.locator("[data-version-status]")).toHaveText(
    /beta\.39 → .*beta\.40/,
  );
  const boxes = await row.evaluate((el) => {
    const label = el.querySelector(".menu-item-label")!;
    const status = el.querySelector("[data-version-status]")!;
    const rect = (node: Element) => {
      const r = node.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    };
    // Measure the label's rendered text, not its box: a squeezed flex item keeps
    // a narrow box while its text spills out underneath the status.
    const range = document.createRange();
    range.selectNodeContents(label);
    const text = range.getBoundingClientRect();
    return {
      row: rect(el),
      label: {
        left: text.left,
        right: text.right,
        top: text.top,
        bottom: text.bottom,
      },
      status: rect(status),
    };
  });
  const sameLine =
    boxes.status.top < boxes.label.bottom &&
    boxes.label.top < boxes.status.bottom;
  if (sameLine)
    expect(boxes.status.left).toBeGreaterThanOrEqual(boxes.label.right - 0.5);
  // The status stays inside the row instead of spilling out of the menu.
  expect(boxes.status.right).toBeLessThanOrEqual(boxes.row.right + 0.5);
}

test.describe("version row with an update waiting", () => {
  test("index menu: the version status does not overlap the label", async ({
    page,
  }) => {
    await pinUpdateAvailable(page);
    await page.goto("/");
    await page.locator("#web-menu-btn").click();
    await expectNoOverlap(page, "#index-version-row");
  });

  test("session menu: the version status does not overlap the label", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "Desktop Chrome",
      "the session menu's version row is desktop-only",
    );
    await pinUpdateAvailable(page);
    await page.goto("/");
    await page
      .locator("[data-sessions-content] a[href^='/session?id=']")
      .first()
      .click();
    await page.locator("#command-menu-btn").click();
    await expectNoOverlap(page, "#command-menu-popover [data-version-row]");
  });
});
