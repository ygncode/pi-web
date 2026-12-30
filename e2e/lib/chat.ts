import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, type Page } from "@playwright/test";

/**
 * Let a "held" stub-pi run ("[[slow:held]]", "[[steps:N:held]]", "[[tools:N:held]]", …) go on to
 * its next stage (see runReleasePath in the stub). Each call releases one
 * stage: assert on that stage before releasing the next.
 */
export function releaseRun(id: string) {
  writeFileSync(join(tmpdir(), `${id}.run-release`), "");
}

/** Let the stub pi of a server with STUB_PI_START=held finish starting for this session. */
export function releaseStart(id: string) {
  writeFileSync(join(tmpdir(), `${id}.start-release`), "");
}

/** Let the stub pi of a server with STUB_PI_OUTLIVES=held end, after its pi-web has. */
export function releaseEnd(id: string) {
  writeFileSync(join(tmpdir(), `${id}.end-release`), "");
}

/** The messages and commands ("!…") the stub pi was given for this session, in that order. */
export function receivedByPi(sessionsDir: string, id: string): string[] {
  const file = join(sessionsDir, "..", "received", id);
  return existsSync(file) ? readFileSync(file, "utf8").trim().split("\n") : [];
}

/**
 * Suspend the browser-local cleanup that removes steer chips when the session
 * reloads. The stub pi echoes a steer immediately, so a normal reload can
 * remove the chip before a screenshot or assertion observes it.
 *
 * Returns a release callback that reenables cleanup and replays a reload event.
 */
export async function suspendSteerChipCleanup(
  page: Page,
): Promise<() => Promise<void>> {
  await page.evaluate(() => {
    const w = window as Window & {
      __piSuspendChipCleanup?: boolean;
      __piOriginalDispatch?: typeof window.dispatchEvent;
    };
    if (w.__piOriginalDispatch) {
      w.__piSuspendChipCleanup = true;
      return;
    }
    w.__piSuspendChipCleanup = true;
    const original = window.dispatchEvent.bind(window);
    w.__piOriginalDispatch = original;
    window.dispatchEvent = function (event: Event) {
      if (
        w.__piSuspendChipCleanup &&
        (event.type === "pi-session-reload" || event.type === "pi-worker-done")
      ) {
        return true;
      }
      return original(event);
    };
  });
  return async () => {
    await page.evaluate(() => {
      const w = window as Window & { __piSuspendChipCleanup?: boolean };
      w.__piSuspendChipCleanup = false;
      window.dispatchEvent(new Event("pi-session-reload"));
    });
  };
}

/**
 * Clicks Stop. For 400 ms after a click on Send the app takes that for the second half
 * of a double tap (double-tap.js), so a test that has just sent something waits.
 */
export async function clickStop(page: Page) {
  await page.waitForTimeout(400);
  await page.locator("#pi-chat-cancel").click();
}

/**
 * Presses Enter on Stop. press() does not wait for a button to show, and Stop is hidden
 * until the page knows that a response is running.
 */
export async function pressStop(page: Page) {
  const stop = page.locator("#pi-chat-cancel");
  await expect(stop).toBeVisible();
  await stop.press("Enter");
}
