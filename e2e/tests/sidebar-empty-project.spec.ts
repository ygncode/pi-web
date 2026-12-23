import { basename } from "node:path";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeSession } from "../lib/sessions";

// A project that has no sessions yet (e.g. registered in Manage Projects) must
// still offer a way to start one from the sidebar.

test("starts a new session from an empty project in the sidebar", async ({
  page,
  sessionsDir,
}, testInfo) => {
  // In the full suite the projects list holds hundreds of test projects.
  test.slow();
  const currentCwd = realWorkingDir();
  const { entries } = buildSession({ cwd: currentCwd });
  const currentId = writeSession(sessionsDir, uniqueSessionName(testInfo, "current"), entries);

  const emptyDir = realWorkingDir();
  const register = await page.request.post("/api/projects", {
    data: { path: emptyDir, action: "register" },
  });
  expect(register.ok()).toBeTruthy();

  await collapseScratchpad(page);
  await page.addInitScript(() => {
    try {
      localStorage.setItem("pi-web:v1:left-sidebar-tab", "projects");
    } catch {
      /* ignore */
    }
  });
  await page.goto(`/session?id=${encodeURIComponent(currentId)}`);
  await expect(page.locator("#messages")).toBeVisible();
  test.skip(await isMobileLayout(page), "desktop sidebar; same component in the mobile drawer");

  const list = page.locator(".sidebar-projects-list");
  const heading = list.locator(".sidebar-project-heading", { hasText: basename(emptyDir) });
  // Empty projects sort last and the list pages in 20 at a time on scroll; in a
  // full parallel run the new project is usually past the first page.
  await expect(async () => {
    await list.evaluate((el) => (el.scrollTop = el.scrollHeight));
    await expect(heading).toBeVisible({ timeout: 250 });
  }).toPass({ timeout: 60_000, intervals: [100] });
  await heading.click();
  await expect(heading).toHaveAttribute("aria-expanded", "true");

  const group = list.locator(".sidebar-project-group", {
    has: page.locator(".sidebar-project-heading", { hasText: basename(emptyDir) }),
  });
  await expect(group).toContainText("No sessions found in this project.");
  await group.getByRole("button", { name: "Start a new session" }).click();

  await expect(page).not.toHaveURL(new RegExp(`id=${encodeURIComponent(currentId)}`));
  await expect(page).toHaveURL(/\/session\?id=/);
  const newHeading = page.locator(".sidebar-project-group--current .sidebar-project-heading");
  await expect(newHeading).toContainText(basename(emptyDir));
});
