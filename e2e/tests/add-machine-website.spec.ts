import type { Page } from "@playwright/test";
import { expect, test } from "../lib/test";

// "Add machine" on the piremotecontrol website: the sheet only adds, the list is in Settings.

test.use({ serviceWorkers: "block" });

const studio = { id: "studio", name: "studio", status: "ready", version: "v1.0.0", terminal: true, displayAllowed: true };
const long = { ...studio, id: "long", name: "build-server-in-the-office-of-the-data-team" };

async function openWebsite(page: Page, path: string) {
  const state = { machines: [studio, long], codes: 0 };
  await page.addInitScript(() =>
    localStorage.setItem("pi-web:v1:service:terminal-told", '["studio","long"]'),
  );
  await page.route(
    (address) => /^(\/m\/studio)?\/(settings|session)?$/.test(address.pathname),
    async (route) => {
      const response = await route.fetch({ url: route.request().url().replace("/m/studio", "") });
      const meta = '<head><meta name="pi-web-service" content="1">';
      await route.fulfill({ response, body: (await response.text()).replace("<head>", meta) });
    },
  );
  await page.route("**/api/machines", (route) =>
    route.fulfill({ json: { self: null, machines: state.machines, displayNotice: false } }),
  );
  await page.route("**/api/machines/code", (route) => {
    state.codes++;
    return route.fulfill({
      json: {
        command: `curl -fsSL https://app.example.com/install | sh -s -- --code CODE-${state.codes}`,
        expiresAt: Date.now() + 600_000,
      },
    });
  });
  await page.goto(path);
  return state;
}

const sheet = (page: Page) => page.getByRole("dialog", { name: "Add machine" });

test("the sheet opens on the command, keeps its code, and names the new machine", async ({ page }) => {
  const state = await openWebsite(page, "/settings?section=machines");
  const add = page.locator("[data-machine-add-button]");
  await add.click();
  const command = sheet(page).locator("[data-machine-command]");
  await expect(command).toBeInViewport({ ratio: 1 });
  await expect(sheet(page).locator("[data-machine-copy]")).toBeInViewport({ ratio: 1 });
  await expect(sheet(page).locator("[data-machine-row]")).toHaveCount(0);
  await sheet(page).getByRole("button", { name: "Close", exact: true }).click();
  await expect(sheet(page)).toHaveCount(0);
  await add.click();
  await expect(command).toContainText("CODE-1");
  state.machines = [studio, long, { ...studio, id: "new", name: "workshop" }];
  await expect(sheet(page).locator("[data-machine-added]")).toContainText("workshop is connected");
  // The details were not opened, so the terminal is told of once, after the sheet.
  const notice = page.locator("[data-terminal-new]");
  await expect(notice).toHaveCount(0);
  await sheet(page).locator("[data-machine-done]").click();
  await expect(sheet(page)).toHaveCount(0);
  await expect(notice).toContainText("workshop");
  await notice.getByRole("button").click();
  await expect(notice).toHaveCount(0);
  await expect(page.locator('[data-machine-row="new"]')).toBeVisible();
  expect(state.codes).toBe(1);
});

test("the switch shows the line for Windows, and nothing is cut off", async ({ page }) => {
  await openWebsite(page, "/settings?section=machines");
  await page.route("**/api/machines/code", (route) =>
    route.fulfill({
      json: {
        command: "unix line",
        commands: {
          unix: "curl -fsSL https://app.example.com/install | PRC_CODE=abcdefghjk sh",
          windows: "$env:PRC_TOKEN='abcdefghjk'; irm https://app.example.com/install.ps1 | iex",
        },
        expiresAt: Date.now() + 600_000,
      },
    }),
  );
  await page.locator("[data-machine-add-button]").click();
  await sheet(page).getByRole("button", { name: "Windows" }).click();
  const command = sheet(page).locator("[data-machine-command]");
  await expect(command).toHaveText("$env:PRC_TOKEN='abcdefghjk'; irm https://app.example.com/install.ps1 | iex");
  await expect(command).toBeInViewport({ ratio: 1 });
  await expect(sheet(page).locator("[data-machine-untried]")).toBeVisible();
  await sheet(page).getByRole("button", { name: "macOS / Linux" }).click();
  await expect(command).toContainText("/install | PRC_CODE=");
  const overflow = await sheet(page).evaluate((element) => element.scrollWidth - element.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("the sheet leads to the list, and Back to where it was opened", async ({ page }) => {
  await openWebsite(page, "/m/studio/");
  // The menu is in the sidebar, which is closed on a phone.
  await page.locator("[data-machine-switcher]").first().dispatchEvent("click");
  await page.locator("[data-machine-add]").dispatchEvent("click");
  await sheet(page).locator("[data-machine-list]").click();
  await expect(page).toHaveURL(/\/settings\?section=machines$/);
  await expect(page.locator('[data-machine-row="studio"]')).toBeVisible();
  await expect(sheet(page)).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/\/m\/studio\//);
});

test("a row has its actions beside the name, and nothing is cut off", async ({ page }) => {
  await openWebsite(page, "/settings?section=machines");
  const row = page.locator('[data-machine-row="long"]');
  const name = (await row.locator(".service-machine-name").boundingBox())!;
  const rename = (await row.locator("[data-machine-rename]").boundingBox())!;
  expect(rename.x).toBeGreaterThanOrEqual(name.x + name.width);
  expect(Math.abs(rename.y - name.y)).toBeLessThan(12);
  await row.locator("[data-machine-options]").click();
  await expect(row.locator("[data-machine-terminal] code")).toBeVisible();
  const overflow = await row.evaluate((element) => element.scrollWidth - element.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
