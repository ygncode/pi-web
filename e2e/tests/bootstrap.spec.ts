import { utimesSync } from "node:fs";
import { join } from "node:path";
import { test, expect, openSessionOutline } from "../lib/test";
import {
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeSession,
} from "../lib/sessions";

// The /session shell embeds the session payload in <script id="pi-session-bootstrap">
// so the SPA paints the first frame without a round-trip to /api/session.
test.describe("session bootstrap (embedded payload)", () => {
  test("renders from the embedded payload without an /api/session fetch", async ({
    page,
    sessionsDir,
  }, testInfo) => {
    const { entries } = buildSession({ cwd: realWorkingDir() });
    const name = uniqueSessionName(testInfo, "boot");
    const id = writeSession(sessionsDir, name, entries);
    // A file written moments ago counts as running (recent-activity window), and
    // the page reloads the session once that ends. Age the file so the only
    // traffic left is the page's own load.
    const anHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    utimesSync(join(sessionsDir, "--home-user-demo-project--", name), anHourAgo, anHourAgo);

    const apiSessionCalls: string[] = [];
    page.on("request", (r) => {
      const u = new URL(r.url());
      if (u.pathname === "/api/session") apiSessionCalls.push(u.search);
    });

    await page.goto(`/session?id=${encodeURIComponent(id)}`);
    await expect(page.locator("#messages")).toContainText("Initial");
    await openSessionOutline(page);
    await expect(page.locator("#tree-container .tree-node").first()).toBeVisible();

    const hasBootstrap = await page.evaluate(
      () => !!document.getElementById("pi-session-bootstrap")?.textContent,
    );
    expect(hasBootstrap).toBe(true);
    // Initial paint comes from the embed: no /api/session GET for the content.
    // The only call allowed is the live stream's catch-up check on open, which
    // asks for the entry count past the embedded entries (count=0, no entries).
    const contentCalls = apiSessionCalls.filter(
      (search) => new URLSearchParams(search).get("count") !== "0",
    );
    expect(contentCalls).toEqual([]);
  });
});
