import { expect, openCommandMenu, openFixtureSession, test } from "../lib/test";

test("the keyboard shortcuts open from the menu, not from the bar", async ({ page }) => {
  await openFixtureSession(page, "demo");
  await expect(page.locator(".session-header-bar")).not.toContainText("⌘/");
  const help = page.locator(".shortcuts-palette");
  const menuButton = page.locator("#command-menu-btn");

  if (page.viewportSize()!.width > 900) {
    await menuButton.click();
    const hint = page.locator('#command-menu-popover [data-action="shortcuts"] kbd');
    const hasKeyboard = await page.evaluate(() => matchMedia("(any-pointer: fine)").matches);
    await expect(hint).toBeVisible({ visible: hasKeyboard });
    await page.keyboard.press("Escape");

    await openCommandMenu(page, '[data-action="shortcuts"]');
    await expect(help).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(help).toHaveCount(0);
    await expect(menuButton).toBeFocused();
  } else {
    await menuButton.click();
    await expect(page.locator("#mobile-command-panel")).toBeVisible();
    await expect(page.locator('#mobile-command-panel [data-action="shortcuts"]')).toHaveCount(0);
    await page.keyboard.press("Escape");
  }

  await page.keyboard.press("Control+/");
  await expect(help).toBeVisible();
});
