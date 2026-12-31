import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Locator, Page, TestInfo } from "@playwright/test";
import { test, expect, collapseScratchpad } from "../lib/test";
import { hold } from "../lib/hold";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// The lists of the composer are drawn again when an answer comes. That must not take away
// the entry that the user is just pressing.

// Holding an answer back needs it on WebKit.
test.use({ serviceWorkers: "block" });

async function open(page: Page, sessionsDir: string, testInfo: TestInfo) {
  const cwd = realWorkingDir();
  for (const file of ["app.js", "README.md"]) writeFileSync(join(cwd, file), "x");
  const { entries } = buildSession({ cwd });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "press"), entries);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator("#pi-chat-status")).toHaveText("idle", { timeout: 20000 });
  return page.locator("#pi-chat-message");
}

async function press(page: Page, item: Locator) {
  await item.hover();
  await page.mouse.down();
}

test("a command pressed while pi's commands load is chosen", async ({ page, sessionsDir }, testInfo) => {
  const box = await open(page, sessionsDir, testInfo);
  const commands = await hold(page, (request) => new URL(request.url()).pathname === "/api/commands");
  await box.fill("/");
  const compact = page.locator('.slash-item[data-insert="compact"]');
  await press(page, compact);
  await commands.release();
  await page.mouse.up();
  await expect(box).toHaveValue("/compact ");
});

test("the arrow keys keep their command when pi's commands arrive", async ({ page, sessionsDir }, testInfo) => {
  const box = await open(page, sessionsDir, testInfo);
  const commands = await hold(page, (request) => new URL(request.url()).pathname === "/api/commands");
  await box.fill("/");
  await box.press("ArrowDown");
  await expect(page.locator(".slash-item.active")).toHaveAttribute("data-insert", "reload");
  await commands.release();
  await expect(page.locator('.slash-item[data-insert="workon"]')).toBeVisible();
  await box.press("Enter");
  await expect(box).toHaveValue("/reload ");
});

test("a file pressed while a narrower list loads is chosen", async ({ page, sessionsDir }, testInfo) => {
  const box = await open(page, sessionsDir, testInfo);
  await box.fill("@");
  const file = page.locator('#pi-chat-mention-list .slash-item[data-insert="app.js"]');
  await expect(file).toBeVisible();
  const files = await hold(page, (request) => new URL(request.url()).pathname === "/api/files");
  await box.pressSequentially("a");
  await files.arrived;
  await press(page, file);
  await files.release();
  await page.mouse.up();
  await expect(box).toHaveValue("app.js ");
});

test("a model pressed while the list is refreshed is chosen", async ({ page, sessionsDir }, testInfo) => {
  let letGo = () => {};
  const isLetGo = new Promise<void>((resolve) => (letGo = resolve));
  const models = ["one", "two"].map((id) => ({ id, name: id, provider: "made-up" }));
  await page.route(
    (url) => url.pathname === "/api/models",
    async (route) => {
      if (new URL(route.request().url()).searchParams.has("refresh")) await isLetGo;
      await route.fulfill({ json: { models } });
    },
  );
  await open(page, sessionsDir, testInfo);
  await page.locator("#pi-chat-model-label").click();
  const model = page.locator('.model-item[data-model-id="two"]');
  await expect(model).toBeVisible();
  const refresh = page.locator("#pi-chat-model-refresh");
  await refresh.click();
  await press(page, model);
  letGo();
  await expect(refresh).toBeEnabled();
  const chosen = page.waitForRequest((request) => new URL(request.url()).pathname === "/api/set-model");
  await page.mouse.up();
  expect((await chosen).postDataJSON().modelId).toBe("two");
});
