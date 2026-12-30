import { appendFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// pi goes on from the last line of a session. A title that is linked past the last answer
// makes the conversation go on beside it.

test("the open page shows a message that goes on beside the last answer", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "beside"), entries);
  const file = join(sessionsDir, "--home-user-demo-project--", id);
  const question = readFileSync(file, "utf8")
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line))
    .findLast((entry) => entry.message?.role === "user");
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator("#messages")).toContainText("Initial reply.");
  const title = { type: "session_info", id: "7e57e001", parentId: question.id, name: "A title" };
  appendFileSync(file, `${JSON.stringify({ ...title, timestamp: new Date().toISOString() })}\n`);
  await expect(page).toHaveTitle(/A title/);
  await page.locator("#pi-chat-message").fill("next one");
  await page.locator("#pi-chat-send").click();
  await expect(page.locator("#messages")).toContainText("Stub reply: next one");
});

test("a label during a response says why it is not set, and works afterwards", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const { entries } = buildSession({ cwd: realWorkingDir() });
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "label"), entries);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await page.locator("#pi-chat-message").fill("long work [[slow:4000]]");
  await page.locator("#pi-chat-send").click();
  await expect(page.locator("#pi-chat-status")).toHaveText("running");
  const setLabel = async () => {
    await page.getByRole("button", { name: "Add or edit label" }).first().click({ force: true });
    await page.locator("#label-modal-input").fill("Checkpoint");
    await page.locator(".label-modal-save").click();
  };
  await setLabel();
  await expect(page.locator("#command-menu-toast")).toContainText("pi is still writing");
  await expect(page.locator("#pi-chat-status")).toHaveText("idle", { timeout: 15000 });
  await setLabel();
  const file = join(sessionsDir, "--home-user-demo-project--", id);
  await expect.poll(() => readFileSync(file, "utf8")).toContain('"label":"Checkpoint"');
});
