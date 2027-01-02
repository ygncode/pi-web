import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Locator } from "@playwright/test";
import { test, expect, collapseScratchpad } from "../lib/test";
import {
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeSession,
} from "../lib/sessions";

// The conversation's working cat used to appear only for a run started from this
// tab (optimistic pending message) or while pi-web streamed a live preview. A run
// driven by a terminal pi, or one in progress across a page reload, showed
// "running" in the composer but no cat in the conversation.
// The spinner style (runcat or braille) is a server-synced setting that
// settings.spec.ts toggles on the shared server, so assert the working preview
// animates rather than which glyph set it uses.
async function expectAnimatedSpinner(preview: Locator) {
  const spinner = preview.locator(".preview-spinner");
  await expect(spinner).not.toHaveText("");
  const firstFrame = await spinner.textContent();
  await expect.poll(() => spinner.textContent(), { timeout: 5000 }).not.toBe(firstFrame);
}

test.describe("working cat", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(
      testInfo.project.name !== "Desktop Chrome",
      "the working preview is viewport-agnostic; run once",
    );
  });

  test("shows for a session run outside pi-web and clears when it finishes", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const id = writeSession(
      sessionsDir,
      uniqueSessionName(testInfo, "external-run"),
      buildSession({ cwd: realWorkingDir() }).entries,
    );

    // A terminal pi reports its run through <agentDir>/session-status/<id>,
    // refreshed while running (pi-web treats entries older than 10s as stale).
    const statusDir = join(dirname(sessionsDir), "session-status");
    const statusFile = join(statusDir, id);
    mkdirSync(statusDir, { recursive: true });
    const reportRunning = () =>
      writeFileSync(
        statusFile,
        JSON.stringify({ sessionId: id, state: "running", updatedAt: new Date().toISOString() }),
      );
    reportRunning();
    const heartbeat = setInterval(reportRunning, 2000);

    try {
      await collapseScratchpad(page);
      await page.goto(`/session?id=${encodeURIComponent(id)}`);

      const preview = page.locator("#chat-preview-stream");
      await expect(preview).toBeVisible({ timeout: 10000 });
      await expect(preview).toHaveClass(/chat-preview-waiting/);
      await expectAnimatedSpinner(preview);
      await expect(page.locator("#chat-pending-user")).toHaveCount(0);
    } finally {
      clearInterval(heartbeat);
      rmSync(statusFile, { force: true });
    }

    await expect(page.locator("#chat-preview-stream")).toHaveCount(0, { timeout: 10000 });
  });

  test("cancel explains instead of pretending for a run outside pi-web", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const id = writeSession(
      sessionsDir,
      uniqueSessionName(testInfo, "external-cancel"),
      buildSession({ cwd: realWorkingDir() }).entries,
    );
    const statusDir = join(dirname(sessionsDir), "session-status");
    const statusFile = join(statusDir, id);
    mkdirSync(statusDir, { recursive: true });
    const reportRunning = () =>
      writeFileSync(
        statusFile,
        JSON.stringify({ sessionId: id, state: "running", updatedAt: new Date().toISOString() }),
      );
    reportRunning();
    const heartbeat = setInterval(reportRunning, 2000);

    try {
      await collapseScratchpad(page);
      await page.goto(`/session?id=${encodeURIComponent(id)}`);

      const cancel = page.locator("#pi-chat-cancel");
      await expect(cancel).toBeVisible({ timeout: 10000 });
      await expect(cancel).toHaveAttribute("title", /outside pi-web/);

      await cancel.click();

      await expect(page.locator("#app-toast")).toHaveText(/outside pi-web/);
      await expect(page.locator("#pi-chat-status")).toHaveText("running");
      await expect(page.locator("#chat-preview-stream")).toBeVisible();
      // The other process's status file is left alone.
      expect(existsSync(statusFile)).toBe(true);
    } finally {
      clearInterval(heartbeat);
      rmSync(statusFile, { force: true });
    }
  });

  test("comes back after reloading the page mid-run", async ({ page, sessionsDir }, testInfo) => {
    const id = writeSession(
      sessionsDir,
      uniqueSessionName(testInfo, "reload-run"),
      buildSession({ cwd: realWorkingDir() }).entries,
    );

    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    await expect(page.locator("#pi-chat-composer")).toHaveAttribute(
      "data-chat-available",
      "true",
    );
    await page.locator("#pi-chat-message").fill("Hold this run open [[slow:30000]]");
    await page.locator("#pi-chat-send").click();
    await expect(page.locator("#pi-chat-status")).toHaveClass(/running/, { timeout: 20000 });
    // The page says so before the message has left. A reload then takes the message back.
    await expect
      .poll(async () => {
        const status = await page.request.get(`/api/worker-status?id=${encodeURIComponent(id)}`);
        return (await status.json()).state;
      })
      .toBe("running");

    // The stub streams nothing more while the run is held open, so after the
    // reload only the worker-status poll can bring the cat back.
    await page.reload();

    const preview = page.locator("#chat-preview-stream");
    await expect(preview).toBeVisible({ timeout: 10000 });
    await expectAnimatedSpinner(preview);
    await expect(page.locator("#chat-preview-stream")).toHaveCount(1);
  });
});
