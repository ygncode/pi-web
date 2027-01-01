import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";
import { collapseScratchpad, expect, test } from "../lib/test";

// Safari does not focus a button that is clicked, so Escape after a click on a
// composer label reaches the page body, not the popup that the label opened.
test("Escape closes the thinking level popup that a click opened", async ({ page, sessionsDir }, testInfo) => {
  const id = writeIdleSession(
    sessionsDir,
    uniqueSessionName(testInfo, "thinking-escape"),
    buildSession({ cwd: realWorkingDir() }).entries,
  );
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");

  const popup = page.locator("#pi-chat-thinking-popup");
  await page.locator("#pi-chat-thinking-label").click();
  await expect(popup).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(popup).toBeHidden();
  await expect(page.locator("#pi-chat-thinking-label")).toBeFocused();
});
