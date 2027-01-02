import type { Page, TestInfo } from "@playwright/test";
import {
  test,
  expect,
  collapseScratchpad,
  isMobileLayout,
  openSessionOutline,
} from "../lib/test";
import {
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeSession,
} from "../lib/sessions";

// See "Back and forward in WebKit" in docs/dev/e2e-testing.md.
test.use({ serviceWorkers: "block" });

// The left sidebar lives in the persistent session-route layout: switching
// sessions rebuilds only the per-session content, never the sidebar.

function writeNamedSession(
  sessionsDir: string,
  testInfo: TestInfo,
  cwd: string,
  label: string,
) {
  const { entries } = buildSession({ cwd });
  const user = entries[3] as { message: { content: { text: string }[] } };
  const assistant = entries[4] as { message: { content: { text: string }[] } };
  user.message.content[0].text = `Prompt for ${label}`;
  assistant.message.content[0].text = `Reply for ${label}`;
  return writeSession(sessionsDir, uniqueSessionName(testInfo, label), entries);
}

const sessionHref = (id: string) => `/session?id=${encodeURIComponent(id)}`;

// Marks the sidebar node and starts recording whether "Loading projects…"
// ever shows up in it from now on.
async function markSidebar(page: Page) {
  await page.evaluate(() => {
    const sidebar = document.getElementById("sidebar")!;
    sidebar.dataset.e2eMarker = "kept";
    const w = window as unknown as { __sawLoadingProjects: boolean };
    w.__sawLoadingProjects = false;
    new MutationObserver(() => {
      if (sidebar.textContent?.includes("Loading projects")) w.__sawLoadingProjects = true;
    }).observe(sidebar, { childList: true, subtree: true, characterData: true });
  });
}

async function expectSameSidebar(page: Page) {
  await expect(page.locator("#sidebar")).toHaveAttribute("data-e2e-marker", "kept");
  expect(
    await page.evaluate(
      () => (window as unknown as { __sawLoadingProjects: boolean }).__sawLoadingProjects,
    ),
  ).toBe(false);
}

test.describe("persistent session sidebar", () => {
  test("keeps the sidebar mounted when switching sessions in the same project", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const cwd = realWorkingDir();
    const idA = writeNamedSession(sessionsDir, testInfo, cwd, "alpha");
    const idB = writeNamedSession(sessionsDir, testInfo, cwd, "beta");

    await collapseScratchpad(page);
    await page.addInitScript(() => {
      try {
        localStorage.setItem("pi-web:v1:left-sidebar-tab", "projects");
      } catch {
        /* ignore */
      }
    });
    // A short viewport so the projects list overflows and can be scrolled.
    const viewport = page.viewportSize()!;
    await page.setViewportSize({ width: viewport.width, height: 340 });
    await page.goto(sessionHref(idA));
    await expect(page.locator("#messages")).toContainText("Reply for alpha");
    test.skip(await isMobileLayout(page), "desktop sidebar; mobile drawer covered below");

    const list = page.locator(".sidebar-projects-list");
    const rowB = list.locator(`.sidebar-project-session[href="${sessionHref(idB)}"]`);
    await expect(rowB).toBeVisible();

    // Expand another (fixture) project and scroll the list.
    const otherProject = list.locator(".sidebar-project-heading", { hasText: "demo-project" });
    await otherProject.click();
    await expect(otherProject).toHaveAttribute("aria-expanded", "true");
    // Only so far that row B stays in view: else the click below scrolls the list.
    await list.evaluate((el) => (el.scrollTop = 20));
    const scrollTop = await list.evaluate((el) => el.scrollTop);
    expect(scrollTop).toBeGreaterThan(0);

    await markSidebar(page);
    await rowB.click();

    await expect(page).toHaveURL(new RegExp(`id=${encodeURIComponent(idB)}`));
    await expect(page.locator("#messages")).toContainText("Reply for beta");
    await expect(page.locator("#messages")).not.toContainText("Reply for alpha");
    await expectSameSidebar(page);
    await expect(otherProject).toHaveAttribute("aria-expanded", "true");
    expect(await list.evaluate((el) => el.scrollTop)).toBe(scrollTop);

    await expect(rowB).toHaveAttribute("aria-current", "page");
    await expect(
      list.locator(`.sidebar-project-session[href="${sessionHref(idA)}"]`),
    ).not.toHaveAttribute("aria-current", "page");

    await openSessionOutline(page);
    const outline = page.locator("#tree-container");
    await expect(outline).toContainText("Prompt for beta");
    await expect(outline).not.toContainText("Prompt for alpha");

    // Back returns to A, still in the same sidebar.
    await page.goBack();
    await expect(page.locator("#messages")).toContainText("Reply for alpha");
    await expect(outline).toContainText("Prompt for alpha");
    await expectSameSidebar(page);
  });

  test("mobile: picking a session closes the drawer and keeps the sidebar", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const cwd = realWorkingDir();
    const idA = writeNamedSession(sessionsDir, testInfo, cwd, "gamma");
    const idB = writeNamedSession(sessionsDir, testInfo, cwd, "delta");

    await collapseScratchpad(page);
    await page.addInitScript(() => {
      try {
        localStorage.setItem("pi-web:v1:left-sidebar-tab", "sessions");
      } catch {
        /* ignore */
      }
    });
    await page.goto(sessionHref(idA));
    await expect(page.locator("#messages")).toContainText("Reply for gamma");
    test.skip(!(await isMobileLayout(page)), "mobile-only drawer behavior");

    const body = page.locator("body");
    await page.locator("#tree-toggle").dispatchEvent("click");
    await expect(body).toHaveClass(/sidebar-open/);

    await markSidebar(page);
    await page.locator(`.sidebar-session-row[href="${sessionHref(idB)}"]`).click();

    await expect(page).toHaveURL(new RegExp(`id=${encodeURIComponent(idB)}`));
    await expect(page.locator("#messages")).toContainText("Reply for delta");
    await expect(body).not.toHaveClass(/sidebar-open/);
    await expect(page.locator("#sidebar")).not.toHaveClass(/open/);
    await expectSameSidebar(page);

    // The drawer still opens (exactly once wired) from the new session's header.
    await page.locator("#tree-toggle").dispatchEvent("click");
    await expect(body).toHaveClass(/sidebar-open/);
    await page.locator("#sidebar-close").click();
    await expect(body).not.toHaveClass(/sidebar-open/);
  });
});
