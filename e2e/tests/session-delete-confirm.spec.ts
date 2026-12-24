import fs from "node:fs";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeSession } from "../lib/sessions";

// Deleting a session from the sidebar asks in the in-app confirm dialog, not a
// native confirm(): Cancel keeps the session, Delete removes its file.

function findSessionFiles(dir: string, id: string): string[] {
  return fs
    .readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((entry) => entry.endsWith(id));
}

test("sidebar delete asks in the confirm dialog before removing the session", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const cwd = realWorkingDir();
  const openId = writeSession(
    sessionsDir,
    uniqueSessionName(testInfo, "delete-open"),
    buildSession({ cwd }).entries,
  );
  const doomedId = writeSession(
    sessionsDir,
    uniqueSessionName(testInfo, "delete-doomed"),
    buildSession({ cwd }).entries,
  );

  let nativeDialogs = 0;
  page.on("dialog", (dialog) => {
    nativeDialogs += 1;
    dialog.dismiss();
  });

  await collapseScratchpad(page);
  await page.addInitScript(() => {
    try {
      localStorage.setItem("pi-web:v1:left-sidebar-tab", "sessions");
    } catch {
      /* ignore */
    }
  });
  await page.goto(`/session?id=${encodeURIComponent(openId)}`);
  await expect(page.locator("#messages")).toBeVisible();
  test.skip(await isMobileLayout(page), "desktop sidebar; same components in the mobile drawer");

  const row = page.locator(
    `#sidebar .sidebar-session-row[href="/session?id=${encodeURIComponent(doomedId)}"]`,
  );
  await expect(row).toBeVisible();
  const openDeleteDialog = async () => {
    await row.hover();
    await row.locator("xpath=..").locator(".row-menu-button").click();
    await page.getByRole("menuitem", { name: "Delete…" }).click();
  };

  const dialog = page.getByRole("alertdialog");
  await openDeleteDialog();
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".confirm-dialog-title")).toHaveText(/^Delete “.+”\?$/);
  await expect(dialog).toContainText("This can’t be undone.");
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(row).toBeVisible();
  expect(findSessionFiles(sessionsDir, doomedId)).toHaveLength(1);

  await openDeleteDialog();
  await dialog.getByRole("button", { name: "Delete" }).click();
  await expect(dialog).toBeHidden();
  await expect(row).toHaveCount(0);
  await expect.poll(() => findSessionFiles(sessionsDir, doomedId)).toHaveLength(0);
  expect(findSessionFiles(sessionsDir, openId)).toHaveLength(1);
  expect(nativeDialogs).toBe(0);
});
