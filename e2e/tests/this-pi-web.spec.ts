import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { removeServer, signIn } from "../lib/machines";
import { startServer, type StartedServer } from "../lib/server";
import { test, expect } from "../lib/test";

// Settings → This pi-web: with a token, and with a key of the website that other
// users of the computer could read, which pi-web does not use.

const TOKEN = "this-pi-web-token";
let server: StartedServer;

test.beforeAll(async ({}, info) => {
  server = await startServer(`this-pi-web-${info.workerIndex}`, { token: TOKEN });
});
test.afterAll(() => removeServer(server));

test("shows who can use this pi-web, without the token or the key", async ({ page }) => {
  await signIn(page, server, TOKEN);
  await page.goto(`${server.baseURL}/settings?section=account`);
  const pane = page.locator("[data-this-pi-web]");
  await expect(pane).toContainText("An access token is set");
  await expect(pane).toContainText("Not set up for a website");
  if (process.env.SHOTS_DIR) await shoot(page, "this-pi-web-token");

  const key = `prc_abcdefghij012345_${"k".repeat(43)}`;
  const remote = { url: "http://127.0.0.1:9", machineId: "abcdefghij012345", key };
  writeFileSync(join(server.agentDir, "pi-web", "remote.json"), JSON.stringify(remote), {
    mode: 0o600,
  });
  await page.reload();
  await expect(pane).toContainText("Set up for 127.0.0.1:9");
  await expect(pane).toContainText("remote disconnect");
  expect(await page.content()).not.toContain(key);
  if (process.env.SHOTS_DIR) await shoot(page, "this-pi-web-connected");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
async function shoot(page: import("@playwright/test").Page, name: string) {
  for (const theme of ["light", "dark"])
    for (const [size, width, height] of [["desktop",1280,800],["ipad",810,1080],["phone",390,844]] as const) {
      await page.setViewportSize({ width, height });
      await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
      await page.screenshot({ path: `${process.env.SHOTS_DIR}/${name}-${theme}-${size}.png` });
    }
}
