import { testWithOwnServer as test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import { buildSession, realWorkingDir, uniqueSessionName, writeSession } from "../lib/sessions";

// A folder shows more of its sessions when its list is scrolled to the end, so the
// first ones must not all fit in the list: then nothing scrolls.

const THEMES = ["dark", "light", "nord", "dracula"];

test("all sessions of a project can be reached by scrolling its list", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const cwd = realWorkingDir();
  const count = 120;
  const ids = Array.from({ length: count }, (_, i) =>
    writeSession(sessionsDir, uniqueSessionName(testInfo, `s${i}`), buildSession({ cwd }).entries),
  );
  await collapseScratchpad(page);
  await page.addInitScript(() => localStorage.setItem("pi-web:v1:left-sidebar-tab", "projects"));
  await page.goto(`/session?id=${encodeURIComponent(ids[0])}`);
  await expect(page.locator("#messages")).toBeVisible();
  test.skip(await isMobileLayout(page), "desktop sidebar; rows in the mobile drawer are taller");

  const group = page.locator(".sidebar-project-group--current");
  await expect(group.locator(".sidebar-project-session-count")).toHaveText(String(count));
  const list = group.locator(".sidebar-project-sessions");
  const scrollsPerTheme = await list.evaluate((el, themes) => {
    const shown = document.documentElement.dataset.theme;
    const result = themes.map((theme) => {
      document.documentElement.dataset.theme = theme;
      return { theme, scrolls: el.scrollHeight > el.clientHeight };
    });
    document.documentElement.dataset.theme = shown;
    return result;
  }, THEMES);
  expect(scrollsPerTheme).toEqual(THEMES.map((theme) => ({ theme, scrolls: true })));

  const rows = list.getByRole("link");
  const scrollToEnd = () => list.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await expect(async () => {
    await scrollToEnd();
    await expect(rows).toHaveCount(count, { timeout: 100 });
  }).toPass({ intervals: [0], timeout: 20_000 });
  await scrollToEnd();
  await expect(rows.last()).toBeInViewport();
});
