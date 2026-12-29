import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { BrowserContext, BrowserType, Page } from "@playwright/test";

type ContextOptions = Parameters<BrowserType["launchPersistentContext"]>[1];

export interface KillableApp {
  /** Opens the browser with the same profile as before. */
  open: (path: string) => Promise<Page>;
  /** SIGKILL for every process of the browser: no pagehide, no flush, nothing. */
  kill: () => Promise<void>;
  remove: () => Promise<void>;
}

/**
 * A browser of its own whose profile stays on disk, to test what survives when the
 * phone or the user kills the app. Closing a page or context would not do: that
 * gives the page its last events, and the browser time to write.
 */
export function killableApp(browserType: BrowserType, options: ContextOptions): KillableApp {
  const dir = mkdtempSync(join(tmpdir(), "pi-web-e2e-profile-"));
  const pidFile = join(dir, "pid");
  // Playwright starts the browser as the leader of a process group and does not
  // tell its pid. `exec` keeps the pid of this script.
  const launcher = join(dir, "launch.sh");
  writeFileSync(
    launcher,
    `#!/bin/sh\necho $$ > '${pidFile}'\nexec '${browserType.executablePath()}' "$@"\n`,
  );
  chmodSync(launcher, 0o755);
  let context: BrowserContext | undefined;

  const kill = async () => {
    if (!context) return;
    const closed = context.waitForEvent("close");
    process.kill(-Number(readFileSync(pidFile, "utf8")), "SIGKILL");
    await closed;
    context = undefined;
  };

  return {
    open: async (path) => {
      context = await browserType.launchPersistentContext(join(dir, "profile"), {
        ...options,
        executablePath: launcher,
      });
      await context.addInitScript(() => {
        localStorage.setItem("pi-web:v1:cat:enabled", "false");
        localStorage.setItem("pi-web:v1:right-sidebar-collapsed", "true");
      });
      const page = context.pages()[0] ?? (await context.newPage());
      await page.goto(path);
      return page;
    },
    kill,
    remove: async () => {
      await kill();
      rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
    },
  };
}
