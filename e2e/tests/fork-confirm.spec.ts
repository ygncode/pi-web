import { test, expect, collapseScratchpad } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeSession } from "../lib/sessions";

// Forking from a message asks in the in-app confirm dialog, not a native
// confirm(): Cancel stays on the session, Fork opens the new one.

test("fork from a message asks in the confirm dialog first", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const id = writeSession(
    sessionsDir,
    uniqueSessionName(testInfo, "fork-confirm"),
    buildSession({ cwd: realWorkingDir() }).entries,
  );

  let nativeDialogs = 0;
  page.on("dialog", (dialog) => {
    nativeDialogs += 1;
    dialog.dismiss();
  });

  await collapseScratchpad(page);
  const sessionUrl = `/session?id=${encodeURIComponent(id)}`;
  await page.goto(sessionUrl);
  const forkButton = page.locator("#messages .user-message .fork-btn").first();
  await expect(forkButton).toBeAttached();

  const dialog = page.getByRole("alertdialog");
  await forkButton.dispatchEvent("click");
  await expect(dialog).toContainText("Fork from this message?");
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  expect(page.url()).toContain(sessionUrl);

  await forkButton.dispatchEvent("click");
  await dialog.getByRole("button", { name: "Fork" }).click();
  await expect(dialog).toBeHidden();
  await expect(page).not.toHaveURL(new RegExp(encodeURIComponent(id).replace(/[.%]/g, "\\$&")));
  await expect(page).toHaveURL(/\/session\?id=/);
  await expect(page.locator("#messages")).toContainText("Initial prompt.");
  expect(nativeDialogs).toBe(0);
});
