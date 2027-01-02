import { basename } from "node:path";
import { testWithOwnServer as test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// Hide in a project's menu takes only that project out of the sidebar, also when the
// project filter was never used, and there are two ways back: Undo and Manage Projects.
// On its own server: it turns the filter of the whole server on.

test("hides a project from its menu, undoes it, and finds it again in Manage Projects", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const open = realWorkingDir();
  const other = realWorkingDir();
  const third = realWorkingDir();
  const add = (cwd: string, name: string) =>
    writeIdleSession(sessionsDir, uniqueSessionName(testInfo, name), buildSession({ cwd }).entries);
  const openId = add(open, "open");
  const otherId = add(other, "other");
  add(third, "third");

  await collapseScratchpad(page);
  await page.addInitScript(() => {
    localStorage.setItem("pi-web:v1:left-sidebar-tab", "projects");
  });
  await page.goto(`/session?id=${encodeURIComponent(openId)}`);
  await expect(page.locator("#messages")).toBeVisible();
  const isMobile = await isMobileLayout(page);
  if (isMobile) await page.locator("#tree-toggle").click();

  const list = page.locator(".sidebar-projects-list");
  const group = (cwd: string) =>
    list.locator(".sidebar-project-group", {
      has: page.locator(".sidebar-project-title", { hasText: basename(cwd) }),
    });
  const choose = async (cwd: string, item: string) => {
    await group(cwd).locator(".sidebar-project-row").hover();
    await group(cwd).locator(".sidebar-project-row .row-menu-button").click();
    await page.getByRole("menuitem", { name: item, exact: true }).click();
  };
  const toast = page.locator(".toast-notice.visible");
  const hiddenRow = list.locator(".sidebar-hidden-projects");
  await expect(group(third)).toBeVisible();
  await expect(hiddenRow).toHaveCount(0);

  await choose(other, "Hide");
  await expect(toast).toContainText("is hidden. Nothing is deleted.");
  await expect(group(other)).toHaveCount(0);
  await expect(group(open)).toBeVisible();
  await expect(group(third)).toBeVisible();
  await expect(hiddenRow).toHaveText("1 hidden project");

  await toast.getByRole("button", { name: "Undo" }).click();
  await expect(group(other)).toBeVisible();
  await expect(hiddenRow).toHaveCount(0);

  await choose(other, "Hide");
  await expect(group(other)).toHaveCount(0);
  // Nothing happened to its session.
  const session = await page.request.get(`/api/sessions?project=${encodeURIComponent(other)}`);
  expect((await session.json()).sessions.map(({ ID }: { ID: string }) => ID)).toEqual([otherId]);

  await hiddenRow.click();
  const sheet = page.locator("#projectsModalOverlay.visible");
  await expect(toast).toHaveCount(0);
  const row = sheet.locator(`.project-row[data-path="${other}"]`);
  await expect(row.getByRole("checkbox")).not.toBeChecked();
  await row.locator(".project-row-name").click();
  await expect(row.getByRole("checkbox")).toBeChecked();
  await sheet
    .locator("#projectsModalBackBtn, #projectsDoneBtn")
    .filter({ visible: true })
    .first()
    .click();
  if (isMobile && !(await group(other).isVisible())) await page.locator("#tree-toggle").click();
  await expect(group(other)).toBeVisible();

  // The open project stays until another one is opened.
  await choose(open, "Hide");
  await expect(toast).toContainText("will be hidden when you open another project");
  await expect(group(open).getByRole("img", { name: /^Hidden/ })).toBeVisible();
  await group(other).locator(".sidebar-project-heading").click();
  await group(other).locator(".sidebar-project-session").click();
  await expect(page).toHaveURL(new RegExp(encodeURIComponent(otherId)));
  await expect(list.locator(".sidebar-project-title", { hasText: basename(open) })).toHaveCount(0);
});

test("after Hide with the keyboard, Undo has the focus", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const add = (cwd: string, name: string) =>
    writeIdleSession(sessionsDir, uniqueSessionName(testInfo, name), buildSession({ cwd }).entries);
  const other = realWorkingDir();
  const openId = add(realWorkingDir(), "open");
  add(other, "other");
  await collapseScratchpad(page);
  await page.addInitScript(() => {
    localStorage.setItem("pi-web:v1:left-sidebar-tab", "projects");
  });
  await page.goto(`/session?id=${encodeURIComponent(openId)}`);
  await expect(page.locator("#messages")).toBeVisible();
  test.skip(await isMobileLayout(page), "keyboard; the same component in the mobile drawer");

  const row = page.locator(".sidebar-project-row", { hasText: basename(other) });
  await row.locator(".row-menu-button").focus();
  await page.keyboard.press("Enter");
  await page.getByRole("menuitem", { name: "Hide", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(row).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Undo" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(row).toBeVisible();
  await expect(page.getByRole("tab", { name: "Projects" })).toBeFocused();
});
