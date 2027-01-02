import type { Locator, Page, TestInfo } from "@playwright/test";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import { activitySession, bash, openSteps, text } from "../lib/activity";
import { realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// See "Back and forward in WebKit" in docs/dev/e2e-testing.md.
test.use({ serviceWorkers: "block" });

async function openSession(page: Page, sessionsDir: string, testInfo: TestInfo) {
  const session = activitySession(realWorkingDir());
  const call = bash("ls");
  session.assistant([call]);
  session.result(call);
  // Enough models to make the Usage window scroll on an iPad too.
  for (let i = 1; i <= 40; i++) {
    session.assistant([text("Done.")], {
      provider: "demo",
      model: `model-${i}`,
      usage: { input: 1000 * i, output: 100 },
    });
  }
  const id = writeIdleSession(sessionsDir, uniqueSessionName(testInfo, "sheet"), session.entries);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator("#pi-chat-status")).toHaveText("idle");
}

async function openFromMenu(page: Page, action: string, name: string): Promise<Locator> {
  await page.locator("#command-menu-btn").click();
  const menu = (await isMobileLayout(page)) ? "#mobile-command-panel" : "#command-menu-popover";
  await page.locator(`${menu} [data-action="${action}"]`).click();
  return opened(page, name);
}

async function opened(page: Page, name: string): Promise<Locator> {
  const sheet = page.getByRole("dialog", { name, exact: true });
  await expect(sheet).toHaveClass(/\bopen\b/);
  await expect(sheet).toBeFocused();
  return sheet;
}

const closeButton = (sheet: Locator) =>
  sheet.locator(".pi-sheet-header").getByRole("button", { name: "Close", exact: true });
const historyMarker = (page: Page) => page.evaluate(() => history.state?.__piSheet);

/** The one way to close in the header: a large X in the top right corner. */
async function expectMobileHeader(page: Page, sheet: Locator, name: string) {
  await expect(sheet.locator(".pi-sheet-header").getByRole("heading", { name })).toBeInViewport();
  await expect(sheet.locator(".pi-sheet-back")).toHaveCount(0);
  await expect(closeButton(sheet)).toBeInViewport({ ratio: 1 });
  await expect
    .poll(async () => {
      const x = (await closeButton(sheet).boundingBox())!;
      const panel = (await sheet.boundingBox())!;
      return {
        width: x.width,
        height: x.height,
        right: Math.round(panel.x + panel.width - x.x - x.width),
        top: Math.round(x.y - panel.y),
      };
    })
    .toEqual({ width: 44, height: 44, right: 4, top: 4 });
}

test.describe("closing a sheet", () => {
  test("Usage has an X that stays in the corner while the content scrolls", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    await openSession(page, sessionsDir, testInfo);
    test.skip(!(await isMobileLayout(page)), "mobile-only header");
    const sheet = await openFromMenu(page, "model-usage", "Usage");
    await expectMobileHeader(page, sheet, "Usage");

    const body = sheet.locator(".pi-sheet-body");
    await body.evaluate((el) => (el.scrollTop = el.scrollHeight));
    expect(await body.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    await expectMobileHeader(page, sheet, "Usage");
  });

  test("the X is below the notch", async ({ page, sessionsDir }, testInfo) => {
    test.skip(testInfo.project.name !== "Mobile Chrome", "only Chromium can report a notch");
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 47 } });
    await openSession(page, sessionsDir, testInfo);
    const sheet = await openFromMenu(page, "model-usage", "Usage");
    await expect
      .poll(async () => Math.round((await closeButton(sheet).boundingBox())!.y))
      .toBe(47 + 4);
  });

  for (const way of ["X", "Escape", "back"] as const) {
    test(`Usage closes with ${way} and leaves the history and the focus right`, async ({
      page,
      sessionsDir,
    }, testInfo) => {
      await openSession(page, sessionsDir, testInfo);
      const mobile = await isMobileLayout(page);
      test.skip(way === "back" && !mobile, "only the mobile sheet has a history entry");
      const url = page.url();

      // Twice: an entry left behind by the first round would show in the second.
      for (let round = 0; round < 2; round++) {
        const sheet = await openFromMenu(page, "model-usage", "Usage");
        expect(Boolean(await historyMarker(page))).toBe(mobile);
        if (way === "X") await closeButton(sheet).click();
        else if (way === "Escape") await page.keyboard.press("Escape");
        else await page.evaluate(() => history.back());
        await expect(sheet).toHaveCount(0);
        await expect.poll(() => historyMarker(page)).toBeUndefined();
        expect(page.url()).toBe(url);
        if (mobile) await expect(page.locator("#command-menu-btn")).toBeFocused();
      }
    });
  }

  test("the other sheets have the same header", async ({ page, sessionsDir }, testInfo) => {
    await openSession(page, sessionsDir, testInfo);
    test.skip(!(await isMobileLayout(page)), "mobile-only header");

    // Diff has a bar of its own, with the same X. Beside the list, on an iPad, the
    // bar is on a sheet that leaves 8px free around it.
    const diff = await openFromMenu(page, "diff", "Diff");
    const closeDiff = diff.getByRole("button", { name: "Close", exact: true });
    await expect(closeDiff).toHaveCount(1);
    const viewport = page.viewportSize()!;
    const isPhone = viewport.width <= 700;
    // Polled, because the sheet slides in.
    await expect
      .poll(async () => {
        const x = (await closeDiff.boundingBox())!;
        return {
          width: Math.round(x.width),
          height: Math.round(x.height),
          right: Math.round(viewport.width - x.x - x.width),
          top: Math.round(x.y),
        };
      })
      .toEqual({ width: 44, height: 44, right: isPhone ? 4 : 18, top: isPhone ? 4 : 12 });
    await closeDiff.click();
    await expect(diff).toHaveCount(0);

    await page.locator("#command-menu-btn").click();
    await page.locator('#mobile-command-panel [data-action="fork"]').click();
    const fork = page.getByRole("dialog", { name: "Fork from message" });
    await expectMobileHeader(page, fork, "Fork from message");
    await closeButton(fork).click();
    await expect(fork).toHaveCount(0);

    await openSteps(page);
    const steps = page.locator(".steps-sheet-panel");
    await expectMobileHeader(page, steps, "Steps");
    // The only sheet that leaves a strip of the page free above it.
    await page.mouse.click(20, 20);
    await expect(steps).toHaveCount(0);
    await expect.poll(() => historyMarker(page)).toBeUndefined();
  });

  test("the desktop dialog keeps its back link and small X", async ({ page, sessionsDir }, testInfo) => {
    await openSession(page, sessionsDir, testInfo);
    test.skip(await isMobileLayout(page), "desktop-only header");
    const sheet = await openFromMenu(page, "model-usage", "Usage");
    await expect(sheet.locator(".pi-sheet-back")).toBeVisible();
    await expect(closeButton(sheet)).toHaveCSS("width", "24px");

    await page.mouse.click(20, 200);
    await expect(sheet).toHaveCount(0);
  });

  test("what is typed right after closing stays in the message box", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    await openSession(page, sessionsDir, testInfo);
    const sheet = await openFromMenu(page, "model-usage", "Usage");
    if (await isMobileLayout(page)) await closeButton(sheet).click();
    else await page.keyboard.press("Escape");
    const composer = page.locator("#pi-chat-message");
    await composer.focus();
    // Longer than the sheet takes to slide away.
    const message = "typed right after closing";
    await page.keyboard.type(message, { delay: 40 });
    await expect(sheet).toHaveCount(0);
    await expect(composer).toHaveValue(message);
    await expect(composer).toBeFocused();
  });
});
