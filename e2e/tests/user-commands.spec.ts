import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page, TestInfo } from "@playwright/test";
import { clickStop, releaseRun, releaseStart } from "../lib/chat";
import { lowDensityInWebKit, REAL_DENSITY } from "../lib/density";
import { startServer, stopServerAndWait } from "../lib/server";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";
import { collapseScratchpad, expect, test } from "../lib/test";

// "!command" in the composer (docs/sequence-flows/user-commands.md). The stub pi really
// runs the commands, each in a temp folder of its own.

// On WebKit the service worker hides requests from page.route().
test.use({ serviceWorkers: "block", ...lowDensityInWebKit });

const input = (page: Page) => page.locator("#pi-chat-message");
const modeBar = (page: Page) => page.locator(".pi-chat-command-mode");
const commands = (page: Page) => page.locator(".user-command");
const savedCommands = (page: Page) => page.locator("#messages .user-command");
const status = (page: Page) => page.locator("#pi-chat-status");

async function open(page: Page, sessionsDir: string, testInfo: TestInfo) {
  const cwd = realWorkingDir();
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "command"), buildSession({ cwd }).entries);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(status(page)).toHaveText("idle", { timeout: 20000 });
  return { id, cwd };
}

async function send(page: Page, text: string) {
  await input(page).fill(text);
  await page.locator("#pi-chat-send").click();
}

const messagesIn = (sessionsDir: string, id: string) =>
  readFileSync(join(sessionsDir, "--home-user-demo-project--", id), "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line).message)
    .filter(Boolean);

test("a command is marked before sending, runs in the project folder and stays after a reload", { tag: REAL_DENSITY }, async ({
  page,
  sessionsDir,
}, testInfo) => {
  const { id, cwd } = await open(page, sessionsDir, testInfo);
  await input(page).fill("!pwd; seq 1 40; exit 3");
  await expect(modeBar(page)).toContainText("Runs as a command. pi sees the output with your next message.");
  await expect(page.locator("#pi-chat-send")).toHaveAttribute("aria-label", "Run command");
  await page.locator("#pi-chat-send").click();

  await expect(savedCommands(page)).toContainText("Exit code 3", { timeout: 20000 });
  await expect(commands(page)).toHaveCount(1);
  await expect(input(page)).toHaveValue("");
  await expect(modeBar(page)).toHaveCount(0);
  await expect(status(page)).toHaveText("idle");
  // Not a message: no preview, nothing for the model.
  await expect(page.locator("#chat-preview-stream")).toHaveCount(0);
  expect(messagesIn(sessionsDir, id).at(-1)).toMatchObject({ role: "bashExecution", exitCode: 3 });

  await page.reload();
  const output = savedCommands(page).locator(".user-command-output");
  await expect(output).toContainText("40");
  await expect(output).not.toContainText(cwd);
  await page.getByRole("button", { name: "Show earlier lines (31)" }).click();
  await expect(output).toContainText(cwd);
  const width = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(width).toBeLessThanOrEqual(0);
});

test("!! keeps the output from pi, and says so", async ({ page, sessionsDir }, testInfo) => {
  const { id } = await open(page, sessionsDir, testInfo);
  await input(page).fill("!!echo secret");
  await expect(modeBar(page)).toContainText("pi does not see it.");
  await page.locator("#pi-chat-send").click();
  await expect(savedCommands(page)).toContainText("pi does not see this", { timeout: 20000 });
  await send(page, "!true");
  await expect(savedCommands(page).last()).toContainText("No output", { timeout: 20000 });
  expect(messagesIn(sessionsDir, id).at(-2)).toMatchObject({ command: "echo secret", excludeFromContext: true });
});

test("live output, a message meanwhile, and stop", async ({ page, sessionsDir }, testInfo) => {
  const { id } = await open(page, sessionsDir, testInfo);
  await send(page, "!echo started; sleep 300");
  await expect(commands(page).locator(".user-command-output")).toHaveText("started", { timeout: 20000 });
  await expect(status(page)).toHaveText("command running");

  // Still there for a page that opens now.
  await page.reload();
  await expect(commands(page)).toContainText("started", { timeout: 20000 });

  await send(page, "!echo second");
  await expect(page.getByText("A command is already running. Stop it first.")).toBeVisible();
  await expect(input(page)).toHaveValue("!echo second");

  // A message neither waits for the command nor ends it.
  await send(page, "are you there");
  await expect(page.locator("#messages")).toContainText("Stub reply: are you there", { timeout: 20000 });
  await expect(status(page)).toHaveText("command running");

  await commands(page).getByRole("button", { name: "Stop command" }).click();
  await expect(savedCommands(page)).toContainText("Stopped", { timeout: 20000 });
  await expect(commands(page)).toHaveCount(1);
  await expect(status(page)).toHaveText("idle");
  expect(messagesIn(sessionsDir, id).at(-1)).toMatchObject({ cancelled: true, output: "started\n" });
});

test("the stop button of the composer stops a command", async ({ page, sessionsDir }, testInfo) => {
  await open(page, sessionsDir, testInfo);
  await send(page, "!echo started; sleep 300");
  // Its output: the command itself has the word too, also before pi has started.
  await expect(commands(page).locator(".user-command-output")).toHaveText("started", { timeout: 20000 });
  const stop = page.locator("#pi-chat-cancel");
  await expect(stop).toHaveAttribute("aria-label", "Stop command", { timeout: 20000 });
  await clickStop(page);
  await expect(savedCommands(page)).toContainText("Stopped", { timeout: 20000 });
});

test("a command stopped before pi has started never runs", async ({ page }, testInfo) => {
  const server = await startServer(`stop-early-${testInfo.testId}`, { env: { STUB_PI_START: "held" } });
  try {
    const saved = await page.request.post(`${server.baseURL}/api/settings`, {
      data: { settings: { "pi-web:v1:cat:enabled": "false" } },
    });
    expect(saved.ok()).toBe(true);
    const cwd = realWorkingDir();
    const id = writeIdleSession(server.sessionsDir, uniqueSessionName(testInfo, "command"), buildSession({ cwd }).entries);
    await collapseScratchpad(page);
    await page.goto(`${server.baseURL}/session?id=${encodeURIComponent(id)}`);
    await send(page, "!touch ran");
    const stop = page.locator("#pi-chat-cancel");
    await expect(stop).toHaveAttribute("aria-label", "Stop command", { timeout: 20000 });
    const stopped = page.waitForResponse((response) => response.url().includes("/api/chat/cancel"));
    await clickStop(page);
    expect((await stopped).ok()).toBe(true);
    releaseStart(id);
    await expect(commands(page)).toContainText("Stopped before it started", { timeout: 20000 });
    await expect(status(page)).toHaveText("idle");
    expect(existsSync(join(cwd, "ran"))).toBe(false);
  } finally {
    await stopServerAndWait(server);
  }
});

test("runs beside a response, which goes on", async ({ page, sessionsDir }, testInfo) => {
  const { id } = await open(page, sessionsDir, testInfo);
  await send(page, "long task [[slow:held]]");
  await expect(status(page)).toHaveText("running", { timeout: 20000 });
  await send(page, "!echo beside");
  await expect(commands(page)).toContainText("beside", { timeout: 20000 });
  await expect(commands(page)).toHaveAttribute("data-command-state", "done");
  await expect(page.locator(".pi-queue-panel")).toHaveCount(0);
  // pi writes it only when the response is over.
  await expect(savedCommands(page)).toHaveCount(0);
  await expect(status(page)).toHaveText("running");
  releaseRun(id);
  await expect(savedCommands(page)).toHaveCount(1, { timeout: 20000 });
  await expect(commands(page)).toHaveCount(1);
  await expect(page.locator("#messages")).toContainText("Stub reply: long task");
});

test("text that only starts with ! can be sent as a message", async ({ page, sessionsDir }, testInfo) => {
  const { id, cwd } = await open(page, sessionsDir, testInfo);
  await input(page).fill("!");
  await expect(modeBar(page)).toHaveCount(0);
  await input(page).fill("!touch made-by-mistake");
  await modeBar(page).getByRole("button", { name: "Send as message" }).click();
  await expect(page.locator("#messages")).toContainText("Stub reply: !touch made-by-mistake", { timeout: 20000 });
  expect(messagesIn(sessionsDir, id).some((message) => message.role === "bashExecution")).toBe(false);
  expect(existsSync(join(cwd, "made-by-mistake"))).toBe(false);
});

test("a queued message that starts with ! stays a message", async ({ page, sessionsDir }, testInfo) => {
  const { id, cwd } = await open(page, sessionsDir, testInfo);
  await send(page, "first [[slow:held]]");
  await expect(status(page)).toHaveText("running", { timeout: 20000 });
  const queued = await page.request.post(`/api/chat/queue?id=${encodeURIComponent(id)}`, {
    data: { message: "!touch from-queue", displayText: "!touch from-queue" },
  });
  expect(queued.ok()).toBe(true);
  releaseRun(id);
  await expect(page.locator("#messages")).toContainText("Stub reply: !touch from-queue", { timeout: 20000 });
  expect(existsSync(join(cwd, "from-queue"))).toBe(false);
});

test("the controls are large enough to tap", { tag: REAL_DENSITY }, async ({ page, sessionsDir }, testInfo) => {
  await open(page, sessionsDir, testInfo);
  test.skip(!(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)), "touch devices only");
  await send(page, "!echo started; sleep 300");
  await expect(commands(page).locator(".user-command-output")).toHaveText("started", { timeout: 20000 });
  const stop = commands(page).getByRole("button", { name: "Stop command" });
  expect((await stop.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await stop.click();
  await expect(savedCommands(page)).toContainText("Stopped", { timeout: 20000 });
  await input(page).fill("!ls");
  const asMessage = modeBar(page).getByRole("button", { name: "Send as message" });
  expect((await asMessage.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});

const asMessageBar = "Sends as a message. It does not run.";

test("a message that failed to send does not come back as a command", async ({ page, sessionsDir }, testInfo) => {
  const { id, cwd } = await open(page, sessionsDir, testInfo);
  await page.route("**/api/chat?*", (route) => route.abort(), { times: 1 });
  await input(page).fill("!touch made-by-mistake");
  await modeBar(page).getByRole("button", { name: "Send as message" }).click();
  await expect(input(page)).toHaveValue("!touch made-by-mistake");
  await expect(modeBar(page)).toContainText(asMessageBar);
  await page.locator("#pi-chat-send").click();
  await expect(page.locator("#messages")).toContainText("Stub reply: !touch made-by-mistake", { timeout: 20000 });
  expect(messagesIn(sessionsDir, id).some((message) => message.role === "bashExecution")).toBe(false);
  expect(existsSync(join(cwd, "made-by-mistake"))).toBe(false);
});

test("a queued message taken back does not become a command", async ({ page, sessionsDir }, testInfo) => {
  const { id, cwd } = await open(page, sessionsDir, testInfo);
  await page.request.patch(`/api/chat/queue?id=${encodeURIComponent(id)}`, { data: { paused: true } });
  await page.request.post(`/api/chat/queue?id=${encodeURIComponent(id)}`, {
    data: { message: "!touch from-queue", displayText: "!touch from-queue" },
  });
  await expect(page.locator(".pi-queue-item")).toHaveCount(1);
  await input(page).press("e");
  await expect(input(page)).toHaveValue("!touch from-queue");
  await expect(modeBar(page)).toContainText(asMessageBar);
  await page.locator("#pi-chat-send").click();
  await expect(page.locator("#messages")).toContainText("Stub reply: !touch from-queue", { timeout: 20000 });
  expect(existsSync(join(cwd, "from-queue"))).toBe(false);

  await input(page).fill("!ls");
  await expect(modeBar(page)).toContainText("Runs as a command.");
});

test.describe("a lost answer", () => {
  const loseAnswer = (page: Page) =>
    page.route("**/api/bash?*", async (route) => {
      await route.fetch();
      await route.abort();
    }, { times: 1 });

  test("the command that started is found, and runs once", async ({ page, sessionsDir }, testInfo) => {
    const { cwd } = await open(page, sessionsDir, testInfo);
    await loseAnswer(page);
    await send(page, "!echo run >> runs; cat runs");
    await expect(savedCommands(page)).toHaveCount(1, { timeout: 20000 });
    await expect(input(page)).toHaveValue("");
    await expect(page.getByText("may have run already")).toHaveCount(0);
    expect(readFileSync(join(cwd, "runs"), "utf8")).toBe("run\n");
  });

  test("the box says that it may have run when nobody knows", async ({ page, sessionsDir }, testInfo) => {
    const { cwd } = await open(page, sessionsDir, testInfo);
    await loseAnswer(page);
    await page.route("**/api/worker-status?*", (route) => route.abort());
    await send(page, "!echo run >> runs");
    await expect(modeBar(page)).toContainText("This may have run already: check first.");
    await expect(input(page)).toHaveValue("!echo run >> runs");
    await expect(page.getByText("Could not run the command")).toHaveCount(0);
    await expect.poll(() => existsSync(join(cwd, "runs")) && readFileSync(join(cwd, "runs"), "utf8")).toBe("run\n");
  });
});
