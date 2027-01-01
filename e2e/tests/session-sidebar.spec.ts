import type { Locator } from "@playwright/test";
import { releaseRun } from "../lib/chat";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import {
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeSession,
} from "../lib/sessions";

test.describe("session sidebar", () => {
  test("highlights the active session and marks a running session with runcat", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "Desktop Chrome",
      "active styling and running status are viewport-agnostic; run once",
    );

    const cwd = realWorkingDir();
    const activeName = uniqueSessionName(testInfo, "sidebar-active");
    const idleName = uniqueSessionName(testInfo, "sidebar-idle");
    const activeId = writeSession(
      sessionsDir,
      activeName,
      buildSession({ cwd }).entries,
    );
    const idleId = writeSession(
      sessionsDir,
      idleName,
      buildSession({ cwd }).entries,
    );

    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(activeId)}`);
    await expect(page.locator("#pi-chat-composer")).toHaveAttribute(
      "data-chat-available",
      "true",
    );

    const activeCard = page.locator(
      `.sidebar-session-row[href="/session?id=${encodeURIComponent(activeId)}"]`,
    );
    const idleCard = page.locator(
      `.sidebar-session-row[href="/session?id=${encodeURIComponent(idleId)}"]`,
    );

    await expect(activeCard).toBeVisible();
    await expect(idleCard).toBeVisible();
    await expect(activeCard).toHaveAttribute("aria-current", "page");

    const [activeBackground, idleBackground] = await Promise.all([
      activeCard.evaluate((element) => getComputedStyle(element).backgroundColor),
      idleCard.evaluate((element) => getComputedStyle(element).backgroundColor),
    ]);
    expect(activeBackground).not.toBe(idleBackground);
    expect(activeBackground).not.toBe("rgba(0, 0, 0, 0)");

    // A line between two sessions, and none below the heading of the day.
    const lines = await page.locator(".sidebar-session-group").first().evaluate((group) =>
      [...group.querySelectorAll(".sidebar-row-with-menu")].map((row) => getComputedStyle(row).borderTopWidth),
    );
    expect(lines.length).toBeGreaterThan(1);
    expect(lines).toEqual(["0px", ...lines.slice(1).map(() => "1px")]);

    await page
      .locator("#pi-chat-message")
      .fill("Keep the sidebar cat running [[slow:30000]]");
    await page.locator("#pi-chat-send").click();

    await expect(activeCard).toHaveClass(/sidebar-session-row--running/, {
      timeout: 20000,
    });
    const indicator = activeCard.locator(".sidebar-session-indicator");
    await expect(indicator).toBeVisible();
    await expect(indicator).toHaveClass(/sidebar-session-indicator--running/);
    await expect(indicator).toHaveCSS("font-family", /runcat/);
    await expect(indicator).not.toHaveText("");
  });

  test("the row menu sits beside the cat and the spinner, not on them", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const cwd = realWorkingDir();
    const write = (prefix: string) =>
      writeSession(sessionsDir, uniqueSessionName(testInfo, prefix), buildSession({ cwd }).entries);
    const activeId = write("sidebar-menu-active");
    const runningId = write("sidebar-menu-running");
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(activeId)}`);
    await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");
    const sent = await page.request.post(`/api/chat?id=${encodeURIComponent(runningId)}`, {
      multipart: { message: "[[slow:held]]" },
    });
    expect(sent.ok()).toBe(true);

    const expectMenuBeside = async (row: Locator, mark: string) => {
      const indicator = row.locator(mark);
      await expect(indicator).toBeVisible({ timeout: 20000 });
      await row.hover();
      const menu = row.locator("xpath=..").locator(".row-menu-button");
      await expect(menu).toHaveCSS("opacity", "1");
      const [markBox, menuBox] = [(await indicator.boundingBox())!, (await menu.boundingBox())!];
      expect(markBox.x + markBox.width).toBeLessThanOrEqual(menuBox.x);
      expect(menuBox.x - (markBox.x + markBox.width)).toBeLessThan(12);
    };

    if (await isMobileLayout(page)) await page.locator("#tree-toggle").dispatchEvent("click");
    for (const tab of ["sessions", "projects"]) {
      await page.locator(`.sidebar-tab[aria-controls="sidebar-${tab}-panel"]`).click();
      const row = (id: string) =>
        page.locator(`#sidebar-${tab}-panel .sidebar-row-with-menu > a[href="/session?id=${encodeURIComponent(id)}"]`);
      await expectMenuBeside(row(activeId), ".sidebar-session-indicator");
      await expectMenuBeside(row(runningId), "[data-running-spinner]");
    }
    releaseRun(runningId);
  });
});
