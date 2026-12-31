import { releaseRun } from "../lib/chat";
import { test, expect, collapseScratchpad } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// Queued messages carry their images on the server (chat_queue_images), so an
// image message survives a reload, drains with its images, and can still be
// sent now or edited after the browser lost the original File objects. The
// stub pi appends " (images: <mime>/<bytes>, …)" to its reply for a prompt
// that carried images, which is how these specs see what pi received.

// Same reasoning as steer-queue.spec.ts: one shared backend serialises SQLite
// writes, so keep this file's tests serial within each project.
test.describe.configure({ mode: "serial" });

// 1x1 PNG and 1x1 GIF: distinct MIME types make the image order visible.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);
const GIF = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");
const PNG_NOTE = `image/png/${PNG.length}`;
const GIF_NOTE = `image/gif/${GIF.length}`;

test.describe("queue with images (stubbed pi)", () => {
  async function openRunningSession(page, sessionsDir, testInfo, prefix, slowMs) {
    const { entries } = buildSession({ cwd: realWorkingDir() });
    const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, prefix), entries);
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");
    const textarea = page.locator("#pi-chat-message");
    await textarea.fill(`task A [[slow:${slowMs}]]`);
    await page.locator("#pi-chat-send").click();
    await expect(page.locator("#pi-chat-cancel")).toBeVisible();
    return { textarea, id };
  }

  async function queueImageMessage(page, textarea, text, files) {
    // The composer is empty after the send, so the action button is Stop ...
    await expect(textarea).toHaveValue("");
    await expect(page.locator("#pi-chat-send")).toBeHidden();
    await page.locator("#pi-chat-images").setInputFiles(files);
    await expect(page.locator(".pi-chat-attachment img")).toHaveCount(files.length);
    // ... and attaching alone must enable it, so an image-only draft can be queued.
    await expect(page.locator("#pi-chat-send")).toBeEnabled();
    if (text) await textarea.fill(text);
    await page.locator("#pi-chat-send").click();
    const row = page.locator(".pi-queue-item");
    await expect(row).toHaveCount(1, { timeout: 15000 });
    // The keys of the queue are of no use on a phone.
    const hasMouse = await page.evaluate(() => matchMedia("(hover: hover)").matches);
    await expect(page.locator(".pi-queue-shortcuts")).toBeVisible({ visible: hasMouse });
    // The composer hands the images to the queue; nothing lingers locally.
    await expect(page.locator(".pi-chat-attachment")).toHaveCount(0);
    await page.getByRole("button", { name: /^Pause$/ }).click();
    await expect(page.locator(".pi-queue-panel--paused")).toBeVisible();
    return row;
  }

  async function reloadAndSeeBadge(page, text, count) {
    await page.reload();
    await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");
    const row = page.locator(".pi-queue-item");
    await expect(row).toHaveCount(1, { timeout: 10000 });
    await expect(row.locator(".pi-queue-item-text")).toHaveText(text);
    await expect(row.locator(".pi-queue-item-images")).toHaveText(String(count));
    await expect(row.locator(".pi-queue-item-images")).toHaveAttribute(
      "aria-label",
      `Images attached: ${count}`,
    );
    return row;
  }

  test("a queued image message survives a reload and drains with its images", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { textarea, id } = await openRunningSession(page, sessionsDir, testInfo, "qimg-drain", "held");
    const msg = `qimg-drain-${testInfo.workerIndex}-${Date.now()}`;
    await queueImageMessage(page, textarea, msg, [
      { name: "a.png", mimeType: "image/png", buffer: PNG },
      { name: "b.gif", mimeType: "image/gif", buffer: GIF },
    ]);

    await reloadAndSeeBadge(page, msg, 2);
    // Let the first run finish, then resume: the drainer sends the item.
    releaseRun(id);
    await expect(page.locator("#messages")).toContainText("Stub reply: task A", { timeout: 20000 });
    await page.getByRole("button", { name: /^Resume$/ }).click();
    await expect(page.locator("#messages")).toContainText(
      `Stub reply: ${msg} (images: ${PNG_NOTE}, ${GIF_NOTE})`,
      { timeout: 20000 },
    );
    await expect(page.locator(".pi-queue-item")).toHaveCount(0);
  });

  test("send now after a reload sends the server-held images", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { textarea } = await openRunningSession(page, sessionsDir, testInfo, "qimg-now", 30000);
    const msg = `qimg-now-${testInfo.workerIndex}-${Date.now()}`;
    await queueImageMessage(page, textarea, msg, [
      { name: "a.gif", mimeType: "image/gif", buffer: GIF },
    ]);

    await reloadAndSeeBadge(page, msg, 1);
    await textarea.focus();
    await expect(page.locator(".pi-queue-item--focused")).toHaveCount(1);
    await page.keyboard.press("Enter");

    await expect(page.locator("#messages")).toContainText(
      `Stub reply: ${msg} (images: ${GIF_NOTE})`,
      { timeout: 20000 },
    );
    await expect(page.locator(".pi-queue-item:not(.pi-queue-item--steer)")).toHaveCount(0);
  });

  test("edit after a reload restores an image-only item's images into the composer", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { textarea } = await openRunningSession(page, sessionsDir, testInfo, "qimg-edit", 30000);
    await queueImageMessage(page, textarea, "", [
      { name: "a.png", mimeType: "image/png", buffer: PNG },
    ]);

    await reloadAndSeeBadge(page, "", 1);
    await textarea.focus();
    await expect(page.locator(".pi-queue-item--focused")).toHaveCount(1);
    await page.keyboard.press("e");

    await expect(page.locator(".pi-queue-item")).toHaveCount(0);
    await expect(page.locator(".pi-chat-attachment img")).toHaveCount(1);
    await expect(textarea).toHaveValue("");

    const msg = `qimg-edit-${testInfo.workerIndex}-${Date.now()}`;
    await textarea.fill(msg);
    await textarea.press("Control+Enter");
    await expect(page.locator("#messages")).toContainText(
      `Stub reply: ${msg} (images: ${PNG_NOTE})`,
      { timeout: 20000 },
    );
  });
});
