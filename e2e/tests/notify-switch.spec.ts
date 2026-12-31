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
