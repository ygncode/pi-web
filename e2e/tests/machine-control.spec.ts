import { test, expect } from "../lib/test";

// The switches on the piremotecontrol website, which is mocked here.
test.use({ serviceWorkers: "block" });

test("a computer is allowed with a code, and the page names what else is reached", async ({ page }) => {
  const machines = ["mini-pc", "setkyar-win", "personal-mac"].map((name) => ({
    id: name.replace("-", ""),
    name,
    status: "ready",
    version: "v1",
    terminal: true,
    control: 1,
    controlOn: name !== "mini-pc",
  }));
  let pairs: { from: string; to: string; withoutAsking: boolean }[] = [{ from: "minipc", to: "personalmac", withoutAsking: false }];
  const posts: unknown[] = [];
  await page.route(
    (address) => address.pathname === "/settings",
    async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace("<head>", '<head><meta name="pi-web-service" content="1">');
      await route.fulfill({ response, body });
    },
  );
  await page.route("**/api/machines", (route) => route.fulfill({ json: { self: null, machines } }));
  await page.route("**/api/machines/control", async (route) => {
    if (route.request().method() === "POST") {
      const change = route.request().postDataJSON();
      posts.push(change);
      pairs = [...pairs, change];
      return route.fulfill({ json: { ok: true } });
    }
    return route.fulfill({ json: { available: true, secondFactor: true, pairs } });
  });
  await page.goto("/settings?section=machines");
  await page.locator('[data-machine-row="minipc"] [data-machine-options]').click();
  const control = page.locator("[data-machine-control]");
  await expect(control.locator("[data-control-off]")).toBeVisible();
  await control.locator('[data-control-from="setkyarwin"] .settings-toggle').click();
  const dialog = page.getByRole("alertdialog").or(page.getByRole("dialog")).filter({ hasText: "ask mini-pc for work?" });
  await expect(dialog).toContainText("mini-pc may ask personal-mac for work, so setkyar-win can reach them too.");
  await dialog.locator("input").fill("123456");
  await dialog.getByRole("button", { name: "Allow" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(control.locator('[data-control-asks="setkyarwin"] input')).toBeChecked();
  expect(posts).toEqual([{ to: "minipc", from: "setkyarwin", allowed: true, withoutAsking: false, code: "123456" }]);
  // Nothing wider than the page.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
