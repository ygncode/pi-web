import { test, expect, collapseScratchpad, openFixtureSession } from "../lib/test";

// The "Check for updates" affordance must not flash: while a check is in
// flight the button itself shows an inline spinner + "Checking…", and the
// separate status row stays hidden so the modal layout never jumps.
test.describe("version modal update check", () => {
  test("shows an inline loading state without a layout-jumping status row", async ({
    page,
  }, testInfo) => {
    // Timing/visual behavior is browser-independent — run on one project.
    test.skip(
      testInfo.project.name !== "Desktop Chrome",
      "loading-state check runs on one project",
    );

    // Pin the initial version state to "up to date" so the modal deterministically
    // opens on the "Check for updates" affordance. Without this the state depends
    // on the binary's build version and a background update check (in CI the
    // binary is stamped with a bare commit SHA, which isn't treated as a dev
    // build, so the poller reports an update and the modal shows "Update &
    // Restart" instead).
    await page.route("**/api/version", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          current: "1.0.0",
          latest: "1.0.0",
          hasUpdate: false,
          isDev: false,
          checkedAt: new Date().toISOString(),
        }),
      });
    });

    // Control the check timing and avoid a real GitHub round-trip: hold the
    // response open long enough to observe the in-flight state, then resolve
    // as "up to date".
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("**/api/check-update", async (route) => {
      await gate;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          current: "1.0.0",
          latest: "1.0.0",
          hasUpdate: false,
          checkedAt: new Date().toISOString(),
        }),
      });
    });

    await openFixtureSession(page, "demo");

    // Open the session menu and the version modal.
    await page.locator("#command-menu-btn").click();
    await page.locator("[data-version-row]:visible").first().click();

    const overlay = page.locator(".version-modal-overlay.open");
    await expect(overlay).toBeVisible();

    const checkBtn = overlay.locator(".version-modal-btn", {
      hasText: "Check for updates",
    });
    await expect(checkBtn).toBeVisible();

    // Click the check; the response is gated, so we're now in the in-flight state.
    await checkBtn.click();

    const loadingBtn = overlay.locator(".version-modal-btn.is-loading");
    await expect(loadingBtn).toHaveText("Checking…");
    await expect(loadingBtn).toBeDisabled();

    // The status row must NOT appear — that pop-in/out is the layout jump we removed.
    await expect(overlay.locator(".version-modal-status")).toBeHidden();

    // Let the check resolve; the modal settles into the up-to-date view.
    release();

    await expect(overlay.locator(".version-modal-body")).toContainText(
      "latest version",
    );
    await expect(overlay.locator(".version-modal-btn.is-loading")).toHaveCount(0);
  });
});

// On WebKit the service worker hides requests from page.route().
test.describe("what an update stops", () => {
  test.use({ serviceWorkers: "block" });

  test("is said beside the button, also for a session that starts meanwhile", async ({ page }) => {
    let running = ["a.jsonl", "b.jsonl"];
    const writes: string[] = [];
    await page.route("**/api/version", (route) =>
      route.fulfill({
        json: {
          current: "v1.0.0",
          latest: "v1.1.0",
          hasUpdate: true,
          isDev: false,
          canRestart: false,
          changelog: "- A change\n".repeat(80),
        },
      }),
    );
    await page.route("**/api/metrics", (route) =>
      route.fulfill({
        json: { workers: running.map((id) => ({ session_id: id, state: "running" })) },
      }),
    );
    await page.route(/\/api\/(update|restart)$/, (route) => {
      writes.push(new URL(route.request().url()).pathname);
      return route.fulfill({ status: 500, json: { error: "made up" } });
    });
    await collapseScratchpad(page);
    await openFixtureSession(page, "demo");
    await page.locator("#command-menu-btn").click();
    await page.locator("[data-version-row]:visible").first().click();

    const update = page.getByRole("button", { name: "Update & Restart" });
    const warning = (count: number) =>
      page.getByText(`Running sessions that will be stopped: ${count}.`);
    await expect(warning(2)).toBeInViewport({ ratio: 1 });
    await expect(page.getByText("pi-web does not run as a service.")).toBeInViewport({ ratio: 1 });
    await expect(update).toBeInViewport({ ratio: 1 });
    await expect(update).toHaveAccessibleDescription(/will be stopped: 2\./);

    running = [...running, "c.jsonl"];
    await update.click();
    await expect(page.getByText("Not updated: a session started there meanwhile.")).toBeInViewport({
      ratio: 1,
    });
    await expect(warning(3)).toBeInViewport({ ratio: 1 });
    expect(writes).toEqual([]);

    await update.click();
    await expect(page.getByText("Update failed: made up")).toBeVisible();
    expect(writes).toEqual(["/api/update"]);
  });
});
