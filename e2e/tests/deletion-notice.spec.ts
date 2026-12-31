import type { Page } from "@playwright/test";
import { test, expect } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// The notice of the piremotecontrol website that the account will be deleted stays on
// every page for days, so it must not lie over what a page begins with.

const day = Date.UTC(2027, 0, 7, 12);

async function openWithDeletion(page: Page, url: string) {
  await page.addInitScript((at) => localStorage.setItem("pi-web:v1:deletion-read", String(at)), day);
  await page.route(
    (address) => ["/settings", "/session"].includes(address.pathname),
    async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(
        "<head>",
        '<head><meta name="pi-web-service" content="1">',
      );
      await route.fulfill({ response, body });
    },
  );
  await page.route("**/api/machines", (route) =>
    route.fulfill({
      json: {
        self: null,
        machines: [],
        deletion: { at: day, firm: true, mine: false, others: false },
      },
    }),
  );
  await page.goto(url);
  await expect(page.locator("[data-deletion]")).toBeVisible();
}

for (const width of [390, 320]) {
  test(`Settings: the first entries can be clicked at ${width} px, also while it is open`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 568 });
    await openWithDeletion(page, "/settings");
    for (const section of ["appearance", "language"]) {
      await page.locator(`[data-settings-nav="${section}"]`).click();
      await expect(page).toHaveURL(new RegExp(`section=${section}`));
      await page.goto("/settings");
      await expect(page.locator("[data-deletion]")).toBeVisible();
    }
    await page.locator("[data-deletion-toggle]").click();
    await expect(page.locator("[data-deletion] p").first()).toBeVisible();
    await page.locator('[data-settings-nav="appearance"]').click();
    await expect(page).toHaveURL(/section=appearance/);
  });
}

test("a session begins below it", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "deletion"), entries);
  await openWithDeletion(page, `/session?id=${encodeURIComponent(id)}`);
  const content = page.locator("#content");
  await content.evaluate((element) => (element.scrollTop = 0));
  const notice = (await page.locator("[data-deletion]").boundingBox())!;
  const first = (await page.locator("#messages").boundingBox())!;
  expect(first.y).toBeGreaterThanOrEqual(notice.y + notice.height);
});

test("open on the smallest screen it does not push the message box out", async ({
  page,
  sessionsDir,
}, testInfo) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "deletion"), entries);
  await openWithDeletion(page, `/session?id=${encodeURIComponent(id)}`);
  await page.locator("[data-deletion-toggle]").click();
  await expect(page.locator("[data-deletion] p").first()).toBeVisible();
  await expect(page.locator("#pi-chat-message")).toBeInViewport({ ratio: 1 });
  await expect(page.locator("#pi-btw-button")).toBeInViewport({ ratio: 1 });
});
