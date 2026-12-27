import type { Page, Request, Route } from "@playwright/test";

const ARRIVAL_TIMEOUT_MS = 10_000;

export interface HeldRequest {
  /**
   * Resolves once the page has sent it (and, for a reply, the server has
   * answered). Fails when that takes longer than 10 seconds from asking.
   */
  readonly arrived: Promise<void>;
  /** Lets it go on, and waits until the page has had time to act on the answer. */
  release: () => Promise<void>;
}

/**
 * Holds the first request that `matches` until release(), so that a spec decides
 * what happens meanwhile instead of racing a timer.
 *
 * - "reply": the server handles it at once; the page gets the answer on release.
 * - "request": it leaves the browser on release.
 * - "failure": it never reaches the server; on release the page gets HTTP 500.
 *
 * A spec that uses it needs `test.use({ serviceWorkers: "block" })`: on WebKit the
 * service worker hides requests from page.route().
 */
export async function hold(
  page: Page,
  matches: (request: Request) => boolean,
  what: "reply" | "request" | "failure" = "reply",
): Promise<HeldRequest> {
  let letGo = () => {};
  const released = new Promise<void>((resolve) => (letGo = resolve));
  let markArrived = () => {};
  const arrived = new Promise<void>((resolve) => (markArrived = resolve));
  let markAnswered = () => {};
  const answered = new Promise<void>((resolve) => (markAnswered = resolve));
  let taken = false;

  await page.route(
    () => true,
    async (route: Route) => {
      if (taken || !matches(route.request())) return route.fallback();
      taken = true;
      const response = what === "reply" ? await route.fetch() : undefined;
      markArrived();
      await released;
      try {
        if (response) await route.fulfill({ response });
        else if (what === "request") await route.continue();
        else await route.fulfill({ status: 500, json: { error: "held request failed" } });
        // Fails too when the page gave up on the request, which is fine.
        await (await route.request().response())?.finished();
      } catch {
        /* the page no longer wants the answer */
      }
      markAnswered();
    },
  );

  const waitForArrival = async () => {
    let timer: NodeJS.Timeout | undefined;
    const tooLate = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        const reason = taken
          ? "the server has not answered the held request"
          : "the page sent no request that matches";
        reject(new Error(`hold(): ${reason} within ${ARRIVAL_TIMEOUT_MS / 1000} s: ${matches}`));
      }, ARRIVAL_TIMEOUT_MS);
    });
    try {
      await Promise.race([arrived, tooLate]);
    } finally {
      clearTimeout(timer);
    }
  };

  return {
    get arrived() {
      return waitForArrival();
    },
    release: async () => {
      await waitForArrival();
      letGo();
      await answered;
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
    },
  };
}
