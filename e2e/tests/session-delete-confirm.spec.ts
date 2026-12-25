import fs from "node:fs";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import {
  appendEntry,
  assistantTextEntry,
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeIdleSession,
} from "../lib/sessions";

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
  // Idle files: a just-written session counts as running for a moment, and the
  // server refuses to delete a running session.
  const cwd = realWorkingDir();
  const openId = writeIdleSession(
    sessionsDir,
    uniqueSessionName(testInfo, "delete-open"),
    buildSession({ cwd }).entries,
  );
  const doomedId = writeIdleSession(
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

test("a row menu stays open while the open session's messages scroll", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const cwd = realWorkingDir();
  const open = buildSession({ cwd });
  const openId = writeIdleSession(
    sessionsDir,
    uniqueSessionName(testInfo, "menu-open"),
    open.entries,
  );
  const otherId = writeIdleSession(
    sessionsDir,
    uniqueSessionName(testInfo, "menu-other"),
    buildSession({ cwd }).entries,
  );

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
  test.skip(await isMobileLayout(page), "desktop sidebar; the mobile drawer covers the messages");

  const row = page.locator(
    `#sidebar .sidebar-session-row[href="/session?id=${encodeURIComponent(otherId)}"]`,
  );
  await row.hover();
  await row.locator("xpath=..").locator(".row-menu-button").click();
  const deleteItem = page.getByRole("menuitem", { name: "Delete…" });
  await expect(deleteItem).toBeVisible();

  await page.evaluate(() => {
    const counter = window as unknown as { messageScrolls: number };
    counter.messageScrolls = 0;
    document.querySelector("#content")!.addEventListener("scroll", () => {
      counter.messageScrolls += 1;
    });
  });
  let parentId = open.lastId;
  for (let turn = 1; turn <= 30; turn += 1) {
    const reply = assistantTextEntry(parentId, `Streamed reply ${turn}. ${"More text. ".repeat(40)}`);
    appendEntry(sessionsDir, openId, reply.entry);
    parentId = reply.id;
  }
  await expect(page.locator("#messages")).toContainText("Streamed reply 30.");
  await expect
    .poll(() =>
      page.evaluate(() => (window as unknown as { messageScrolls: number }).messageScrolls),
    )
    .toBeGreaterThan(0);

  await expect(deleteItem).toBeVisible();
  await deleteItem.click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
});
