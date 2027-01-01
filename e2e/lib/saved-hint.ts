import type { Page } from "@playwright/test";

/**
 * Settings shows "Saved" for 1.2 seconds, which a slow computer can miss between two looks.
 * Call this before the change; the function it returns waits until "Saved" was shown.
 */
export async function watchForSaved(page: Page) {
  const seen = await page.evaluateHandle(() => {
    const result = { saved: false };
    new MutationObserver(() => {
      if (document.querySelector("[data-settings-saved].visible")) result.saved = true;
    }).observe(document.body, { subtree: true, childList: true, attributeFilter: ["class"] });
    return result;
  });
  return () => page.waitForFunction((result) => result.saved, seen, { timeout: 5_000 });
}
