import type { Page } from "@playwright/test";

/** What visualViewport reports, in the units a browser reports it. */
export interface VisualViewportState {
  height: number;
  offsetTop?: number;
  scale?: number;
}

/**
 * Replace window.visualViewport with one the test drives. Playwright cannot
 * open an on-screen keyboard; iOS answers one by shrinking and panning the
 * visual viewport only, so this is what the page gets to see. Call before
 * navigating. Until setVisualViewport() is called it follows the window.
 */
export async function fakeVisualViewport(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const viewport = new EventTarget() as any;
    const state: any = { offsetTop: 0, scale: 1 };
    for (const key of ["height", "offsetTop", "scale"]) {
      Object.defineProperty(viewport, key, { get: () => state[key] ?? window.innerHeight });
    }
    Object.defineProperty(viewport, "width", { get: () => window.innerWidth / state.scale });
    Object.defineProperty(viewport, "offsetLeft", { get: () => 0 });
    viewport.change = (next: any) => {
      Object.assign(state, { height: undefined, offsetTop: 0, scale: 1 }, next);
      viewport.dispatchEvent(new Event("resize"));
      viewport.dispatchEvent(new Event("scroll"));
    };
    Object.defineProperty(window, "visualViewport", { configurable: true, value: viewport });
  });
}

/** Set what the fake reports; null follows the window again (keyboard closed). */
export async function setVisualViewport(
  page: Page,
  state: VisualViewportState | null,
): Promise<void> {
  await page.evaluate((next) => (window.visualViewport as any).change(next ?? {}), state);
}
