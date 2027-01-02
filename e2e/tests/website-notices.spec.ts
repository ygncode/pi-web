import type { Page } from "@playwright/test";
import { test, expect, isMobileLayout } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// What the piremotecontrol website says once must not lie over what a new user needs.

test.use({ serviceWorkers: "block" });

const notices = {
  terminal: { shows: "[data-terminal-new]", list: { terminal: true } },
  names: { shows: "[data-machine-names]", list: { namesNotice: true, displayNotice: true } },
};

async function openWith(page: Page, { shows, list }: (typeof notices)["terminal" | "names"], url: string, status = "ready") {
  await page.route(
    (address) => /^(\/m\/studio)?\/(settings|session)$/.test(address.pathname),
    async (route) => {
      const response = await route.fetch({ url: route.request().url().replace("/m/studio", "") });
      const body = (await response.text()).replace(
        "<head>",
        '<head><meta name="pi-web-service" content="1">',
      );
      await route.fulfill({ response, body });
    },
  );
  const { terminal = false, ...asked } = { ...list } as { terminal?: boolean };
  await page.route("**/api/machines", (route) =>
    route.fulfill({
      json: { self: null, machines: [{ id: "studio", name: "studio", status, terminal }], ...asked },
    }),
  );
  await page.goto(url);
  await expect(page.locator(shows).filter({ visible: true })).toHaveCount(1);
}

for (const [name, notice] of Object.entries(notices)) {
  test(`${name}: Settings can be used beside it`, async ({ page }) => {
    await openWith(page, notice, "/settings?section=appearance");
    // `trial` waits until a click would reach the button.
    await page.getByRole("button", { name: "Add theme" }).click({ trial: true });
    await page.goto("/settings?section=machines");
    await expect(page.locator(notice.shows)).toBeVisible();
    await page.locator("[data-machine-add-button]").click({ trial: true });
    await page.locator(`${notice.shows} button`).click({ trial: true });
  });

  test(`${name}: the message box is free`, async ({ page, sessionsDir }, info) => {
    const { entries } = buildSession({ cwd: realWorkingDir() });
    const id = writeIdleSession(sessionsDir, uniqueSessionName(info, "notices"), entries);
    await openWith(page, notice, `/session?id=${encodeURIComponent(id)}`);
    await page.locator("#pi-chat-message").fill("hello");
    await page.locator("#pi-chat-send").click({ trial: true });
    await page.locator("#pi-btw-button").click({ trial: true });
    const shown = (await page.locator(notice.shows).boundingBox())!;
    const box = (await page.locator("#pi-chat-composer").boundingBox())!;
    expect(shown.y + shown.height).toBeLessThanOrEqual(box.y);
    // A long one scrolls inside.
    await page.locator(`${notice.shows} button`).click({ trial: true });
  });
}

const paused = {
  shows: "[data-live-time]",
  list: { liveTime: { state: "paused", usedHours: 180, hours: 60, pauseHours: 180, until: 0 } },
};
const move = (page: Page, url: string) => page.evaluate((to) => history.pushState({}, "", to), url);

test("the pause stays closed on the way to Settings and back", async ({ page, sessionsDir }, info) => {
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(info, "paused"), entries);
  const chat = `/session?id=${encodeURIComponent(id)}`;
  await openWith(page, paused, chat);
  await page.locator(`${paused.shows} button`).click();
  await expect(page.locator(paused.shows)).toHaveCount(0);
  await move(page, "/settings?section=language");
  await expect(page.locator(".settings-pane")).toBeVisible();
  await expect(page.locator(paused.shows)).toHaveCount(0);
  await move(page, chat);
  await expect(page.locator("#pi-chat-message")).toBeVisible();
  await expect(page.locator(paused.shows)).toHaveCount(0);
});

test("on Schedules nothing is left of the message box", async ({ page, sessionsDir }, info) => {
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(info, "schedules"), entries);
  await openWith(page, notices.terminal, `/session?id=${encodeURIComponent(id)}`);
  test.skip(await isMobileLayout(page), "it is at the top there");
  await move(page, "/schedules");
  await expect(page.locator(".schedules-page")).toBeVisible();
  const { height } = page.viewportSize()!;
  await expect
    .poll(async () => {
      const box = (await page.locator(notices.terminal.shows).boundingBox())!;
      return height - box.y - box.height;
    })
    .toBe(16);
});

for (const status of ["ready", "offline"]) {
  test(`is shown while the machine of Settings is offline, last known as ${status}`, async ({
    page,
  }) => {
    await page.route("**/m/studio/api/**", (route) =>
      route.fulfill({ status: 502, json: { error: "offline", code: "machine_offline" } }),
    );
    await openWith(page, notices.names, "/m/studio/settings?section=machines", status);
    await expect(page.locator("[data-machine-unavailable]")).toBeVisible();
    await expect(page.locator(notices.names.shows).filter({ visible: true })).toHaveCount(1);
  });
}

test("what pi changed covers neither the sidebar nor the message box", async ({ page, sessionsDir }, info) => {
  const change = { id: "a", machines: ["studio"], key: "pi-web-theme", value: "light", canUndo: true };
  await page.route("**/api/display-changes", (route) =>
    route.fulfill({ json: { total: 1, changes: [change] } }),
  );
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(info, "changes"), entries);
  await openWith(
    page,
    { shows: "[data-display-changes]", list: {} } as never,
    `/session?id=${encodeURIComponent(id)}`,
  );
  const composer = page.locator("#pi-chat-composer");
  await expect(composer).toHaveAttribute("data-chat-available", "true");
  const shown = (await page.locator("[data-display-changes]").boundingBox())!;
  const box = (await composer.boundingBox())!;
  expect(shown.y + shown.height).toBeLessThanOrEqual(box.y);
  if (!(await isMobileLayout(page))) {
    const sidebar = (await page.locator("#sidebar").boundingBox())!;
    expect(shown.x).toBeGreaterThanOrEqual(sidebar.x + sidebar.width);
  }
  await page.locator(".display-change-undo").click({ trial: true });
});
