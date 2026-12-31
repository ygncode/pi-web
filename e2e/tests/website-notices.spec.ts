import type { Page } from "@playwright/test";
import { test, expect } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// What the piremotecontrol website says once must not lie over what a new user needs.

test.use({ serviceWorkers: "block" });

const notices = {
  terminal: { shows: "[data-terminal-new]", list: { terminal: true } },
  names: { shows: "[data-machine-names]", list: { namesNotice: true, displayNotice: true } },
};

async function openWith(page: Page, { shows, list }: (typeof notices)["terminal" | "names"], url: string) {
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
  const { terminal = false, ...asked } = { ...list } as { terminal?: boolean };
  await page.route("**/api/machines", (route) =>
    route.fulfill({
      json: { self: null, machines: [{ id: "studio", name: "studio", status: "ready", terminal }], ...asked },
    }),
  );
  await page.goto(url);
  await expect(page.locator(shows)).toHaveCount(1);
  await expect(page.locator(shows)).toBeVisible();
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
