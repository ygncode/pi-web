import { api, removeServer, signIn } from "../lib/machines";
import { startServer, type StartedServer } from "../lib/server";
import { expect, test } from "../lib/test";

// The switch is one setting for all devices. A browser that cannot show notifications,
// such as Safari on an iPhone before pi-web is on the home screen, must not turn it off.

const TOKEN = "notify-switch-token";
const KEY = "pi-share:v1:notify-on-done";
let server: StartedServer;

test.beforeAll(async ({}, info) => {
  server = await startServer(`notify-switch-${info.workerIndex}`, { token: TOKEN });
});
test.afterAll(() => removeServer(server));

for (const [browser, prepare] of [
  ["has no notifications", () => Reflect.deleteProperty(window, "Notification")],
  [
    "refuses them",
    () =>
      Object.assign(window, {
        Notification: { permission: "default", requestPermission: async () => "denied" },
      }),
  ],
] as const) {
  test(`touching the switch where the browser ${browser} leaves it on for others`, async ({
    page,
  }) => {
    const save = (value: string) =>
      api(server, TOKEN, "/api/settings", { body: { settings: { [KEY]: value } } });
    await save(browser === "refuses them" ? "false" : "true");
    await page.addInitScript(prepare);
    await signIn(page, server, TOKEN);
    const saved: string[] = [];
    page.on("request", (request) => {
      if (request.method() === "POST" && request.url().endsWith("/api/settings")) {
        saved.push(request.postData() ?? "");
      }
    });
    const loaded = page.waitForResponse((answer) => answer.url().endsWith("/api/settings"));
    await page.goto(`${server.baseURL}/settings?section=notifications`);
    await (await loaded).finished();
    const row = page.locator(".settings-row", { has: page.locator(`[data-setting="${KEY}"]`) });
    await row.locator(".slider").click({ force: true });
    await page.waitForTimeout(500);
    expect(saved.filter((body) => body.includes(KEY))).toEqual([]);
    await expect(row.locator("input")).not.toBeChecked();
  });
}

test("a browser that blocks notifications asks before it turns them off for others", async ({
  page,
}) => {
  await api(server, TOKEN, "/api/settings", { body: { settings: { [KEY]: "true" } } });
  const saved = async () =>
    (await (await api(server, TOKEN, "/api/settings")).json()).settings[KEY];
  await page.addInitScript(() => {
    Object.assign(window, {
      Notification: { permission: "denied", requestPermission: async () => "denied" },
    });
    // Desktop Safari's engine on Linux freezes the page in the real one.
    if (window.PushManager) PushManager.prototype.getSubscription = async () => null;
  });
  await signIn(page, server, TOKEN);
  await page.goto(`${server.baseURL}/settings?section=notifications`);
  const row = page.locator(".settings-row", { has: page.locator(`[data-setting="${KEY}"]`) });
  const box = row.locator("input");
  await expect(row).toContainText("This browser blocks notifications");
  await expect(box).toBeChecked();

  await row.locator(".slider").click();
  const dialog = page.getByRole("alertdialog").or(page.getByRole("dialog"));
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(box).toBeChecked();
  expect(await saved()).toBe("true");

  await row.locator(".slider").click();
  await dialog.getByRole("button", { name: "Turn off" }).click();
  await expect.poll(saved).toBe("false");
  await expect(box).not.toBeChecked();
  await expect(box).toBeDisabled();
});
