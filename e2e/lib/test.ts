import { readFileSync, rmSync } from "node:fs";
import { test as base, expect, type Page } from "@playwright/test";
import { STATE_FILE, type ServerState } from "./paths";
import { releasePort, startServer, stopServerAndWait, type StartedServer } from "./server";

function readState(): ServerState {
  return JSON.parse(readFileSync(STATE_FILE, "utf8"));
}

interface Fixtures {
  /** Absolute path to the temp sessions dir the server watches (for mutating tests). */
  sessionsDir: string;
}

/** WebKit can stand still, see "Back and forward in WebKit" in docs/dev/e2e-testing.md, or draw nothing for seconds. */
async function howThePageIs(page: Page) {
  const within2s = (answer: Promise<unknown>) =>
    Promise.race([
      answer.then(() => true, () => false),
      new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 2000)),
    ]);
  if (!(await within2s(page.evaluate(() => 1)))) return "at the end: the page gives no answer";
  const frame = page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
  return (await within2s(frame)) ? "at the end: the page answers and draws" : "at the end: the page answers but draws no frame";
}

export const test = base.extend<Fixtures>({
  // Override baseURL from the running server discovered in global-setup.
  baseURL: async ({}, use) => {
    await use(readState().baseURL);
  },
  sessionsDir: async ({}, use) => {
    await use(readState().sessionsDir);
  },
  // Belt-and-suspenders for the cat gatekeeper: global-setup disables it
  // server-side, but settings hydrate asynchronously, so also set localStorage
  // before any page script runs to cover the synchronous pre-hydration read.
  page: async ({ page }, use, testInfo) => {
    // For the log of a failed test: the page itself only says that it could not start.
    const faults: string[] = [];
    page.on("pageerror", (error) => faults.push(`error in the page: ${error.stack ?? error.message}`));
    page.on("requestfailed", (request) => {
      if (request.resourceType() !== "script") return;
      faults.push(`script not loaded: ${request.url()} ${request.failure()?.errorText}`);
    });
    await page.addInitScript(() => {
      try {
        localStorage.setItem("pi-web:v1:cat:enabled", "false");
        // Mirror the server-seeded "show all" artifact filter for the synchronous
        // pre-hydration read. Filter tests override this with their own init script.
        localStorage.setItem("pi-web:v1:artifacts:include", "");
      } catch {
        /* ignore */
      }
    });
    await use(page);
    if (testInfo.status === testInfo.expectedStatus) return;
    if (!page.isClosed()) faults.push(await howThePageIs(page));
    console.log(faults.join("\n"));
  },
});

/**
 * Like `test`, with a server for each test. For lists that every client of a server
 * shows: when another test adds or removes a row there, the rows below move, and a
 * click whose press and release land on different elements is lost.
 */
export const testWithOwnServer = test.extend<{ ownServer: StartedServer }>({
  ownServer: async ({}, use, testInfo) => {
    const server = await startServer(`own-${testInfo.testId}`);
    const saved = await fetch(`${server.baseURL}/api/settings`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        settings: { "pi-web:v1:cat:enabled": "false", "pi-web:v1:auto-title:enabled": "false" },
      }),
    });
    expect(saved.ok).toBe(true);
    await use(server);
    await stopServerAndWait(server);
    releasePort(server);
    rmSync(server.agentDir, { recursive: true, force: true });
  },
  baseURL: async ({ ownServer }, use) => use(ownServer.baseURL),
  sessionsDir: async ({ ownServer }, use) => use(ownServer.sessionsDir),
});

/**
 * Resolve the active layout at runtime. Layout follows the 900px breakpoint,
 * not the device type — iPad portrait (810px) is mobile, landscape (~1080px)
 * is desktop — so callers must check this AFTER navigating to a real page
 * (matchMedia on about:blank does not reflect the project viewport).
 */
export async function isMobileLayout(
  page: import("@playwright/test").Page,
): Promise<boolean> {
  return page.evaluate(() => window.matchMedia("(max-width: 900px)").matches);
}

/**
 * Start with the scratchpad (right sidebar) collapsed. On narrow viewports it
 * otherwise overlays the header/composer and intercepts clicks. Must be called
 * before navigating (it installs an init script read by the page's bootstrap).
 */
export async function collapseScratchpad(
  page: import("@playwright/test").Page,
): Promise<void> {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("pi-web:v1:right-sidebar-collapsed", "true");
    } catch {
      /* ignore */
    }
  });
}

/** Notes with text open as a preview: shows the text itself, ready to type in. */
export async function editNotes(page: import("@playwright/test").Page): Promise<void> {
  const textarea = page.locator("#scratchpad-textarea");
  // The preview may come only now, when the notes have loaded.
  await expect(async () => {
    if (await textarea.isHidden()) await page.locator("#scratchpad-mode").click({ timeout: 1_000 });
    await textarea.focus({ timeout: 1_000 });
    await expect(textarea).toBeFocused({ timeout: 1_000 });
  }).toPass();
}

/** Opens the session's "⋯" menu and clicks the item that matches the selector. */
export async function openCommandMenu(
  page: import("@playwright/test").Page,
  item: string,
): Promise<void> {
  await page.locator("#command-menu-btn").click();
  await page
    .locator("#command-menu-popover, #mobile-command-panel")
    .locator(item)
    .filter({ visible: true })
    .click();
}

export async function openSessionOutline(
  page: import("@playwright/test").Page,
): Promise<void> {
  const outlineTab = page.locator(
    '[role="tab"][aria-controls="sidebar-outline-panel"]',
  );
  await outlineTab.dispatchEvent("click");
  await expect(outlineTab).toHaveAttribute("aria-selected", "true");
}

/** The ids of all rows of the shown outline, of which only those on screen are in the page. */
export function outlineIds(page: import("@playwright/test").Page): Promise<string[]> {
  return page.locator("#tree-container").evaluate(async (list) => {
    const ids = new Set<string>();
    const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    for (let top = 0; top < list.scrollHeight; top += list.clientHeight) {
      list.scrollTop = top;
      await nextFrame();
      await nextFrame();
      list.querySelectorAll<HTMLElement>(".tree-node").forEach(({ dataset }) => ids.add(dataset.id!));
    }
    return [...ids];
  });
}

/** Committed read-only fixture sessions, by the title the sidebar shows. */
export const FIXTURE_SESSIONS = {
  demo: "demo.jsonl", // "add deepseek-v4-pro ..." in /home/user/demo-project
  notes: "notes.jsonl", // "Fix the failing unit test" in /home/user/notes-app
} as const;

/** Open a fixture session directly (there is no sessions list page). */
export async function openFixtureSession(
  page: import("@playwright/test").Page,
  name: keyof typeof FIXTURE_SESSIONS,
): Promise<void> {
  await page.goto(`/session?id=${FIXTURE_SESSIONS[name]}`);
  await expect(page.locator("#messages")).toBeVisible();
}

export { expect };
