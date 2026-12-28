import { answerRename } from "../lib/rename";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeSession } from "../lib/sessions";

// The open session's sidebar row follows its title as soon as it changes
// (auto-title or rename), instead of keeping the file name until a refresh.

for (const tab of ["projects", "sessions"] as const) {
  test(`${tab} tab: the open session's row shows its new title without a refresh`, async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { entries } = buildSession({ cwd: realWorkingDir() });
    const id = writeSession(sessionsDir, uniqueSessionName(testInfo, "title"), entries);

    await collapseScratchpad(page);
    await page.addInitScript((value) => {
      try {
        localStorage.setItem("pi-web:v1:left-sidebar-tab", value);
      } catch {
        /* ignore */
      }
    }, tab);
    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    await expect(page.locator("#messages")).toBeVisible();
    test.skip(await isMobileLayout(page), "desktop sidebar; same components in the mobile drawer");

    // Both tabs stay mounted; only the selected one is visible.
    const listClass = tab === "projects" ? ".sidebar-project-session" : ".sidebar-session-row";
    const row = page.locator(`#sidebar ${listClass}[href="/session?id=${encodeURIComponent(id)}"]`);
    await expect(row).toBeVisible();

    const title = `Renamed ${testInfo.workerIndex} ${Date.now()}`;
    await page.locator("#command-menu-btn").click();
    await page.locator("#command-menu-popover").getByText("Rename", { exact: true }).click();
    await answerRename(page, title);

    await expect(page.locator("#session-header-title")).toHaveText(title);
    await expect(row).toContainText(title);
  });
}
