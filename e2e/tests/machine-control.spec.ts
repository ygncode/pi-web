import { test, expect } from "../lib/test";

// The switch on the piremotecontrol website, which is mocked here.
test.use({ serviceWorkers: "block" });

test("the other computers are switched off for one computer", async ({ page }) => {
  const machines = ["mini-pc", "setkyar-win"].map((name) => ({
    id: name.replace("-", ""),
    name,
    status: "ready",
    version: "v1",
    terminal: true,
    control: 2,
    controlOn: true,
    controlAllowed: true,
  }));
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
    const change = route.request().postDataJSON();
    posts.push(change);
    machines.find(({ id }) => id === change.id)!.controlAllowed = change.allowed;
    await route.fulfill({ json: { ok: true } });
  });
  await page.goto("/settings?section=machines");
  await page.locator('[data-machine-row="minipc"] [data-machine-options]').click();
  const option = page.locator('[data-machine-control="minipc"]');
  const toggle = option.getByRole("checkbox", { name: "Your other computers may use mini-pc" });
  await expect(toggle).toBeChecked();
  await option.locator(".settings-toggle").click();
  await expect(toggle).not.toBeChecked();
  expect(posts).toEqual([{ id: "minipc", allowed: false }]);
  // Nothing wider than the page.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
