import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test, expect, openFixtureSession } from "../lib/test";
import { STATE_FILE, type ServerState } from "../lib/paths";
import { startServer, stopServer } from "../lib/server";

function writeCustomThemeFixture() {
  const state = JSON.parse(readFileSync(STATE_FILE, "utf8")) as ServerState;
  const webDir = join(state.agentDir, "pi-web");
  mkdirSync(webDir, { recursive: true });
  const css = [
    `[data-theme="custom"] {`,
    `  --body-bg: rgb(1, 2, 3);`,
    `  --surface: rgb(4, 5, 6);`,
    `  --text: rgb(240, 241, 242);`,
    `}`,
  ].join("\n");
  writeFileSync(join(webDir, "custom-themes.css"), css);
}

// Isolated setting that nothing else asserts on, so the round-trip can mutate
// shared server-side state without affecting other specs.
const SPINNER = '[data-setting="pi-sessions:spinner-style"]';

// The sidebar nav replaces the old single-stack layout: each section is hidden
// until its sidebar entry is clicked. On mobile the click also drills into the
// pane view; on desktop the active section is already shown but clicking is a
// no-op, so calling this unconditionally keeps the tests viewport-agnostic.
async function openSection(page: import("@playwright/test").Page, id: string) {
  await page.locator(`[data-settings-nav="${id}"]`).click();
}

test.describe("settings page", () => {
  test("loads with controls", async ({ page }) => {
    await page.goto("/settings");
    await openSection(page, "sessionsList");
    await expect(page.locator(SPINNER)).toBeVisible();
  });

  test("loads and applies a custom theme stylesheet", async ({ page }) => {
    writeCustomThemeFixture();

    const css = await page.request.get("/custom-themes.css");
    expect(css.ok()).toBeTruthy();
    expect(css.headers()["content-type"]).toContain("text/css");
    expect(await css.text()).toContain(`--body-bg: rgb(1, 2, 3)`);

    await page.goto("/settings");
    await openSection(page, "appearance");
    const select = page.locator('[data-setting="pi-web-theme"]');
    await expect(select).toBeVisible();

    if ((await select.inputValue()) === "custom") {
      const savedDark = page.waitForResponse(
        (r) =>
          r.url().includes("/api/settings") && r.request().method() === "POST",
      );
      await select.selectOption("dark");
      await savedDark;
    }

    const savedCustom = page.waitForResponse(
      (r) =>
        r.url().includes("/api/settings") && r.request().method() === "POST",
    );
    await select.selectOption("custom");
    await savedCustom;

    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
      .toBe("custom");
    await expect
      .poll(() =>
        page.evaluate(() => getComputedStyle(document.body).backgroundColor),
      )
      .toBe("rgb(1, 2, 3)");
  });

  // The theme setting is one server-wide value that every open tab follows
  // live. On the shared server the custom-stylesheet test above sets it to
  // "custom" from all seven projects, which would switch this page's theme
  // mid-test, so this runs once against a private server.
  test("adds, applies and removes a user theme", async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== "Desktop Chrome",
      "user themes are stored server-side; run once",
    );
    const server = await startServer("agent-user-theme");
    try {
      await addApplyAndRemoveUserTheme(page, server.baseURL);
    } finally {
      stopServer(server.child.pid!);
      rmSync(server.agentDir, { recursive: true, force: true });
    }
  });

  async function addApplyAndRemoveUserTheme(
    page: import("@playwright/test").Page,
    baseURL: string,
  ) {
    const name = "e2e-sea";
    const row = page.locator(`[data-user-theme-row="${name}"]`);
    const select = page.locator('[data-setting="pi-web-theme"]');
    const themesSaved = () =>
      page.waitForResponse(
        (r) =>
          r.url().includes("/api/themes") && r.request().method() === "POST",
      );

    await page.goto(`${baseURL}/settings`);
    await openSection(page, "appearance");
    await page.locator("[data-user-theme-add]").click();
    await page.locator('[data-user-theme-field="name"]').fill(name);
    await page
      .locator('[data-user-theme-field="css"]')
      .fill(`[data-theme="${name}"] { --body-bg: rgb(7, 8, 9); }`);
    const added = themesSaved();
    await page.locator("[data-user-theme-save]").click();
    expect((await added).ok()).toBeTruthy();

    // The new theme is listed, offered in the menu, and its stylesheet is live
    // without a reload.
    await expect(row).toBeVisible();
    await expect(select.locator(`option[value="${name}"]`)).toHaveCount(1);
    const css = await page.request.get(`${baseURL}/themes/${name}.css`);
    expect(css.headers()["content-type"]).toContain("text/css");

    await row.locator("[data-user-theme-use]").click();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
      .toBe(name);
    await expect
      .poll(() =>
        page.evaluate(() => getComputedStyle(document.body).backgroundColor),
      )
      .toBe("rgb(7, 8, 9)");

    // A reload boots straight into the user theme: the server links its
    // stylesheet before the boot script runs.
    await page.reload();
    await openSection(page, "appearance");
    await expect(select).toHaveValue(name);
    await expect
      .poll(() =>
        page.evaluate(() => getComputedStyle(document.body).backgroundColor),
      )
      .toBe("rgb(7, 8, 9)");

    // Removing the active theme falls back to Dark and drops its stylesheet.
    const removed = themesSaved();
    await row.locator("[data-user-theme-remove]").click();
    await page.locator(".confirm-dialog-btn.confirm").click();
    expect((await removed).ok()).toBeTruthy();
    await expect(row).toHaveCount(0);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
      .toBe("dark");
    expect(
      (await page.request.get(`${baseURL}/themes/${name}.css`)).status(),
    ).toBe(404);
  }

  // Settings persist in one global server-side store; running this on all 7
  // projects in parallel would race on the same key. Persistence is
  // browser-independent, so verify it on a single project.
  test("persists a setting server-side across reload", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "Desktop Chrome",
      "server-side persistence is browser-independent; run once",
    );

    await page.goto("/settings");
    await openSection(page, "sessionsList");
    const select = page.locator(SPINNER);
    await expect(select).toBeVisible();

    const current = await select.inputValue();
    const next = current === "runcat" ? "braille" : "runcat";

    // Changing the control writes through to the server via POST /api/settings.
    const saved = page.waitForResponse(
      (r) =>
        r.url().includes("/api/settings") && r.request().method() === "POST",
    );
    await select.selectOption(next);
    await saved;

    // Drop the local cache so the reloaded value can only come from the server.
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();

    // Reload returns to the default (Appearance) pane; re-enter Sessions List
    // before asserting the round-tripped value.
    await openSection(page, "sessionsList");
    await expect(page.locator(SPINNER)).toHaveValue(next);
  });

  // Alignment: all form controls in the settings control column must share the
  // same rendered width so the column has consistent left and right edges.
  test("form controls share a uniform width", async ({ page }, testInfo) => {
    // Run only on Desktop Chrome — layout is visual, browser-independent, and
    // a single representative viewport (1280×720) is enough.
    test.skip(
      testInfo.project.name !== "Desktop Chrome",
      "visual alignment check runs on one project",
    );

    await page.goto("/settings");
    await openSection(page, "sessionsList");
    await expect(page.locator(SPINNER)).toBeVisible();

    // Collect bounding-box widths of every select, number, and time input that
    // sits inside a .settings-control.
    const widths: number[] = await page.evaluate(() => {
      const controls = document.querySelectorAll<HTMLElement>(
        ".settings-control select, .settings-control input[type='number'], .settings-control input[type='time']",
      );
      return Array.from(controls).map((el) =>
        Math.round(el.getBoundingClientRect().width),
      );
    });

    expect(widths.length).toBeGreaterThan(0);

    // All controls must be the same width (uniform column).
    const first = widths[0];
    for (const w of widths) {
      expect(w).toBe(first);
    }
  });

  // Alignment: on narrow viewports (≤560px) rows must stack vertically so the
  // label and control don't compete for horizontal space.
  test("rows stack vertically on narrow viewports", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "Desktop Chrome",
      "responsive stacking check runs on one project",
    );

    await page.setViewportSize({ width: 400, height: 800 });
    await page.goto("/settings");
    await openSection(page, "sessionsList");
    await expect(page.locator(SPINNER)).toBeVisible();

    const flexDirection = await page.evaluate(() => {
      const row = document.querySelector<HTMLElement>(".settings-row");
      return row ? getComputedStyle(row).flexDirection : null;
    });

    expect(flexDirection).toBe("column");
  });

  // Regression: AppearanceSettings used to write $state while computing the font
  // <select> value during render. With a custom font configured, that throws
  // svelte state_unsafe_mutation when the component mounts during a client-side
  // route swap (not a fresh page load), blanking the settings page. Direct loads
  // happened to be safe, so this only reproduces via in-app navigation.
  test("client-side nav to settings is safe with a custom font set", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    // A custom font (not a builtin) must be the active value when AppearanceSettings
    // mounts during the route swap — that's when its font-select renders inside an
    // {#each} block effect, where the old code wrote $state. Serve it from settings
    // hydration so the value survives (a localStorage-only seed gets overwritten by
    // hydration before we navigate).
    await page.route("**/api/settings", async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({
          json: { settings: { "pi-web:v1:font-ui": "Comic Sans MS" } },
        });
      } else {
        await route.fulfill({ json: { ok: true } });
      }
    });

    await openFixtureSession(page, "demo");

    // Navigate to settings client-side (Cmd+,), not a full page load.
    await page.keyboard.press("Meta+Comma");

    // The swap must complete: the settings page renders instead of blanking, and
    // no state_unsafe_mutation is thrown computing the font <select> value.
    await expect(page).toHaveURL(/\/settings$/);
    await expect(page.locator(".session-header-title")).toHaveText("Settings");
    expect(errors.filter((m) => /state_unsafe_mutation/.test(m))).toEqual([]);
  });

  // Sidebar navigation: clicking a section in the left nav swaps the visible
  // pane. Only one section component is mounted at a time, so controls from
  // other sections must be absent until their entry is clicked.
  test("sidebar swaps section pane on click", async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== "Desktop Chrome",
      "sidebar swap is viewport-agnostic on desktop; run once",
    );

    await page.goto("/settings");
    // Appearance is the default pane; the theme control proves it.
    await expect(page.locator('[data-setting="pi-web-theme"]')).toBeVisible();
    await expect(page.locator(SPINNER)).toHaveCount(0);

    await page.locator('[data-settings-nav="sessionsList"]').click();
    await expect(page.locator(SPINNER)).toBeVisible();
    await expect(page.locator('[data-setting="pi-web-theme"]')).toHaveCount(0);
  });

  // Session Display defaults (issue #48). Three tests cover the feature end
  // to end: the /settings page round-trip, the bug-fix invariant that an
  // in-session toggle is scoped to that session id, and the migration that
  // discards the pre-PR global blob. They share a key (toggle:thinking) and
  // assume specific server-side starting state, so they run serially in the
  // same worker (the file is fullyParallel by default — see playwright.config).
  test.describe.serial("session display defaults", () => {
    const ACTIVITY = '[data-setting="pi-web:v1:toggle:activity"]';
    const OLD_VIEW_SETTINGS = ["thinking", "tools", "tool-outputs"].map(
      (name) => `[data-setting="pi-web:v1:toggle:${name}"]`,
    );
    const OLD_VIEW_BUTTONS = ["thinking", "tools", "tool-output"].map(
      (name) => `[data-action="toggle-${name}"]`,
    );

    const setActivityDefault = async (
      page: import("@playwright/test").Page,
      on: boolean,
    ) => {
      const r = await page.request.post("/api/settings", {
        data: { settings: { "pi-web:v1:toggle:activity": String(on) } },
      });
      expect(r.ok()).toBeTruthy();
    };

    // These tests switch the activity view off for the whole server, and open
    // pages follow that live. On the shared server, specs running at the same
    // time would see the old view, so the group has a server of its own.
    // Playwright resolves baseURL before beforeAll runs, so it starts there.
    let server: Awaited<ReturnType<typeof startServer>> | undefined;
    test.use({
      baseURL: async ({}, use, testInfo) => {
        if (testInfo.project.name === "Desktop Chrome")
          server ??= await startServer("agent-session-display");
        await use(server?.baseURL);
      },
    });
    test.afterAll(() => {
      if (!server) return;
      stopServer(server.child.pid!);
      rmSync(server.agentDir, { recursive: true, force: true });
    });

    // POST the toggle defaults before each test in this group so a partial
    // earlier run can't make the next test depend on stale state. The other
    // three toggles only work outside the activity view, so it is off here;
    // the tests about the activity view turn it on.
    test.beforeEach(async ({ page }, testInfo) => {
      test.skip(
        testInfo.project.name !== "Desktop Chrome",
        "server-side settings are browser-independent; run once",
      );
      const r = await page.request.post("/api/settings", {
        data: {
          settings: {
            "pi-web:v1:toggle:activity": "false",
            "pi-web:v1:toggle:thinking": "true",
            "pi-web:v1:toggle:tools": "true",
            "pi-web:v1:toggle:tool-outputs": "false",
          },
        },
      });
      expect(r.ok()).toBeTruthy();
    });

    test("the activity view is on by default and replaces the other three switches", async ({
      page,
    }) => {
      // A server nobody has changed a setting on.
      const fresh = await startServer("agent-activity-default");
      try {
        await page.goto(`${fresh.baseURL}/settings?section=sessionDisplay`);
        await expect(page.locator(ACTIVITY)).toBeChecked();
        for (const setting of OLD_VIEW_SETTINGS)
          await expect(page.locator(setting)).toBeDisabled();

        await page.goto(`${fresh.baseURL}/session?id=demo.jsonl`);
        await expect(
          page.locator('[data-action="toggle-activity"]'),
        ).toHaveAttribute("aria-pressed", "true");
        for (const button of OLD_VIEW_BUTTONS)
          await expect(page.locator(button)).toBeHidden();
        await expect(page.locator(".help-hint")).toContainText("A activity");
        await expect(page.locator(".help-hint-other-toggles")).toBeHidden();
      } finally {
        stopServer(fresh.child.pid!);
        rmSync(fresh.agentDir, { recursive: true, force: true });
      }
    });

    test("turning the activity view off in Settings applies to sessions", async ({
      page,
    }) => {
      await setActivityDefault(page, true);
      await page.goto("/settings");
      await openSection(page, "sessionDisplay");
      await expect(page.locator(ACTIVITY)).toBeChecked();

      const saved = page.waitForResponse(
        (r) =>
          r.url().includes("/api/settings") &&
          r.request().method() === "POST",
      );
      await page.locator(`label.settings-toggle:has(${ACTIVITY})`).click();
      expect((await saved).ok()).toBeTruthy();
      for (const setting of OLD_VIEW_SETTINGS)
        await expect(page.locator(setting)).toBeEnabled();

      // Without the local cache the value can only come from the server.
      await page.evaluate(() => window.localStorage.clear());
      await openFixtureSession(page, "demo");
      await expect(
        page.locator('[data-action="toggle-activity"]'),
      ).toHaveAttribute("aria-pressed", "false");
      for (const button of OLD_VIEW_BUTTONS)
        await expect(page.locator(button)).toBeVisible();
      await expect(page.locator(".help-hint-other-toggles")).toBeVisible();
    });

    test("the A key switches one session, and T works only in the old view", async ({
      page,
    }) => {
      await setActivityDefault(page, true);
      await openFixtureSession(page, "demo");
      const activity = page.locator('[data-action="toggle-activity"]');
      const thinking = page.locator('[data-action="toggle-thinking"]');
      await expect(activity).toHaveAttribute("aria-pressed", "true");
      await page.evaluate(() =>
        (document.activeElement as HTMLElement | null)?.blur(),
      );

      // T does nothing in the activity view: thinking is still on afterwards.
      await page.keyboard.press("t");
      await page.keyboard.press("a");
      await expect(activity).toHaveAttribute("aria-pressed", "false");
      await expect(thinking).toBeVisible();
      await expect(thinking).toHaveAttribute("aria-pressed", "true");
      await page.keyboard.press("t");
      await expect(thinking).toHaveAttribute("aria-pressed", "false");

      // The choice is kept for this session and does not reach another one.
      await page.reload();
      await expect(activity).toHaveAttribute("aria-pressed", "false");
      await expect(thinking).toHaveAttribute("aria-pressed", "false");
      await openFixtureSession(page, "notes");
      await expect(activity).toHaveAttribute("aria-pressed", "true");
      await expect(thinking).toBeHidden();
    });

    // /settings round-trip: the three header toggles (thinking, tools, tool
    // outputs) have configurable initial visibility. The /settings page writes
    // through to /api/settings, and the next session load picks the new value
    // up via loadToggleState before the user has touched the header buttons.
    // Verified by checking the buttons' aria-pressed state, which
    // syncToggleButtons sets on attachHeaderHandlers.
    test("defaults persist and apply to new session loads", async ({
      page,
    }) => {
      const thinkingInput = '[data-setting="pi-web:v1:toggle:thinking"]';
      // The <input> is visually hidden by .settings-toggle CSS; the wrapping
      // <label> is what the user actually clicks. Target the label for
      // interactions and the input for state assertions.
      const thinkingLabel = `label.settings-toggle:has(${thinkingInput})`;

      await page.goto("/settings");
      await openSection(page, "sessionDisplay");
      await expect(page.locator(thinkingLabel)).toBeVisible();
      await expect(page.locator(thinkingInput)).toBeChecked();

      // Default is "true" (matches the previous hardcoded behavior); flip to
      // off and assert the change is POSTed.
      const saved = page.waitForResponse(
        (r) =>
          r.url().includes("/api/settings") &&
          r.request().method() === "POST",
      );
      await page.locator(thinkingLabel).click();
      await saved;
      await expect(page.locator(thinkingInput)).not.toBeChecked();

      // Drop the localStorage cache so the next page load can only get the
      // setting back from the server, then reload to confirm it stays off.
      await page.evaluate(() => window.localStorage.clear());
      await page.reload();
      await openSection(page, "sessionDisplay");
      await expect(page.locator(thinkingInput)).not.toBeChecked();

      // Open the demo session and assert the header toggle reflects the new
      // default. aria-pressed is set by syncToggleButtons during
      // attachHeaderHandlers, so it captures the state loadToggleState
      // computed.
      await openFixtureSession(page, "demo");
      await expect(
        page.locator('[data-action="toggle-thinking"]'),
      ).toHaveAttribute("aria-pressed", "false");
    });

    // Per-session override (issue #48 follow-up): when the user toggles a
    // header button inside a session, the override is scoped to that session.
    // Other sessions still follow the configured /settings default. Regression
    // guard for the bug where a single global blob shadowed the setting across
    // every session.
    test("in-session header toggle override is scoped to that session", async ({
      page,
    }) => {
      // Clean any blob a previous test in this group might have left on this
      // browser context. The beforeEach has reset server-side defaults.
      await page.goto("/");
      await page.evaluate(() =>
        window.localStorage.removeItem("pi.sessionDetail.toggleState"),
      );

      // Open the demo session and toggle thinking off via the header button —
      // this is the "in-session override" the bug used to leak to every other
      // session.
      await openFixtureSession(page, "demo");
      const demoUrl = page.url();
      await expect(
        page.locator('[data-action="toggle-thinking"]'),
      ).toHaveAttribute("aria-pressed", "true");
      await page.locator('[data-action="toggle-thinking"]').click();
      await expect(
        page.locator('[data-action="toggle-thinking"]'),
      ).toHaveAttribute("aria-pressed", "false");

      // Navigate to a different session; the configured default (thinking on)
      // must apply — the demo override must not leak.
      await openFixtureSession(page, "notes");
      await expect(
        page.locator('[data-action="toggle-thinking"]'),
      ).toHaveAttribute("aria-pressed", "true");

      // Re-open the demo session; the per-session override must still apply
      // there (the blob remembers it specifically for that session id).
      await page.goto(demoUrl);
      await expect(
        page.locator('[data-action="toggle-thinking"]'),
      ).toHaveAttribute("aria-pressed", "false");
    });

    // Migration: a pre-existing flat-state blob (one shared override for every
    // session) must be ignored after this PR so the configured default
    // applies. Regression guard for the exact bug surfaced in the screenshot
    // review.
    test("stale flat-shape toggle blob is ignored by loadToggleState", async ({
      page,
    }) => {
      // Seed localStorage with the old flat shape before any session loads,
      // matching what users from before this PR have on their machines.
      await page.goto("/");
      await page.evaluate(() => {
        window.localStorage.setItem(
          "pi.sessionDetail.toggleState",
          JSON.stringify({
            thinkingExpanded: false,
            toolsVisible: false,
            toolOutputsExpanded: true,
          }),
        );
      });
      await openFixtureSession(page, "demo");

      // The configured defaults (thinking on, tools on, tool outputs off) must
      // win — the flat blob is treated as no overrides.
      await expect(
        page.locator('[data-action="toggle-thinking"]'),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(
        page.locator('[data-action="toggle-tools"]'),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(
        page.locator('[data-action="toggle-tool-output"]'),
      ).toHaveAttribute("aria-pressed", "false");
    });

    // Cold-cache first paint: before this fix, the toggle controller was
    // created from an empty localStorage and never re-read after
    // hydrateSettings() resolved, so a fresh browser would render hardcoded
    // defaults instead of the user's configured ones. After the fix, the
    // controller's reload() runs once hydration lands, catching the rendered
    // header up to the configured default.
    test("first paint with empty localStorage picks up configured defaults after hydrate", async ({
      page,
    }) => {
      // Configure the server-side default to a non-hardcoded value so we can
      // distinguish "hydrate worked and reload() ran" from "hardcoded fallback".
      const seeded = await page.request.post("/api/settings", {
        data: { settings: { "pi-web:v1:toggle:thinking": "false" } },
      });
      expect(seeded.ok()).toBeTruthy();

      // Land on the index, wipe the localStorage cache so the session page's
      // synchronous loadToggleState() runs against an empty store. The fresh
      // context means there's no per-session blob either.
      await page.goto("/");
      await page.evaluate(() => window.localStorage.clear());
      await openFixtureSession(page, "demo");

      // Without reload-after-hydrate, this stayed at "true" indefinitely because
      // the controller was constructed before localStorage was populated.
      await expect(
        page.locator('[data-action="toggle-thinking"]'),
      ).toHaveAttribute("aria-pressed", "false");
    });

    // Gating: while tool calls are hidden, the "Tool output" header button and
    // its matching settings toggle have no visible effect, so both must
    // surface as disabled. The state itself is preserved so re-enabling tools
    // restores the prior tool-output choice.
    test("tool-output toggle is disabled while tools are hidden", async ({
      page,
    }) => {
      // Session header: open demo, hide tools, assert the Tool output button is
      // disabled; show tools again, assert it's re-enabled.
      await openFixtureSession(page, "demo");
      const toolOutputBtn = page.locator(
        '[data-action="toggle-tool-output"]',
      );
      await expect(toolOutputBtn).toBeEnabled();
      await page.locator('[data-action="toggle-tools"]').click();
      await expect(toolOutputBtn).toBeDisabled();
      await page.locator('[data-action="toggle-tools"]').click();
      await expect(toolOutputBtn).toBeEnabled();

      // Settings page: same gating on the "Expand tool outputs by default"
      // input — disabled when "Show tool calls by default" is off.
      await page.goto("/settings");
      await openSection(page, "sessionDisplay");
      const toolsInput = page.locator(
        '[data-setting="pi-web:v1:toggle:tools"]',
      );
      const toolOutputsInput = page.locator(
        '[data-setting="pi-web:v1:toggle:tool-outputs"]',
      );
      const toolsLabel = `label.settings-toggle:has([data-setting="pi-web:v1:toggle:tools"])`;
      await expect(toolsInput).toBeChecked();
      await expect(toolOutputsInput).toBeEnabled();
      const offSaved = page.waitForResponse(
        (r) =>
          r.url().includes("/api/settings") &&
          r.request().method() === "POST",
      );
      await page.locator(toolsLabel).click();
      await offSaved;
      await expect(toolOutputsInput).toBeDisabled();
    });

    // Hiding tools must leave a visible marker next to each tool call, not a
    // stranded timestamp. Mirrors the .thinking-collapsed "Thinking ..."
    // placeholder pattern.
    test("hiding tools surfaces the 'Tool: <name> ...' collapsed marker", async ({
      page,
    }) => {
      await openFixtureSession(page, "demo");

      // Default state: tools visible, placeholder hidden.
      await expect(
        page.locator('[data-action="toggle-tools"]'),
      ).toHaveAttribute("aria-pressed", "true");
      const placeholders = page.locator(".tool-call-collapsed");
      await expect(placeholders.first()).toBeAttached();
      await expect(placeholders.first()).toBeHidden();
      await expect(page.locator(".tool-execution").first()).toBeVisible();

      // Toggle tools off and assert the swap — placeholder becomes visible,
      // tool-execution is hidden.
      await page.locator('[data-action="toggle-tools"]').click();
      await expect(placeholders.first()).toBeVisible();
      await expect(placeholders.first()).toContainText(/^Tool: \S+ \.\.\./);
      await expect(page.locator(".tool-execution").first()).toBeHidden();
    });
  });

  // Mobile drill-in: at narrow widths the sidebar fills the viewport and the
  // pane is hidden until a section is tapped; the header back arrow returns to
  // the list. Mirrors the iOS Settings pattern.
  test("mobile drill-in shows list, then pane, then list", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "Desktop Chrome",
      "mobile layout is viewport-driven, not browser-specific; run once",
    );

    await page.setViewportSize({ width: 400, height: 800 });
    await page.goto("/settings");

    // List view: sidebar items visible, pane (and its mounted default section)
    // hidden by CSS until the user drills in.
    await expect(
      page.locator('[data-settings-nav="appearance"]'),
    ).toBeVisible();
    await expect(page.locator(".settings-pane")).toBeHidden();
    await expect(page.locator(".session-header-title")).toHaveText("Settings");

    // Drill into Appearance: pane content shows, sidebar hides, header swaps.
    await page.locator('[data-settings-nav="appearance"]').click();
    await expect(page.locator('[data-setting="pi-web-theme"]')).toBeVisible();
    await expect(page.locator(".settings-sidebar")).toBeHidden();
    await expect(page.locator(".session-header-title")).toHaveText(
      "Appearance",
    );

    // Header back returns to the list.
    await page.locator(".session-header-back").click();
    await expect(
      page.locator('[data-settings-nav="appearance"]'),
    ).toBeVisible();
    await expect(page.locator(".settings-pane")).toBeHidden();
    await expect(page.locator(".session-header-title")).toHaveText("Settings");
  });
});

// MCP servers: the section edits <agentDir>/mcp.json, the file pi reads. The
// server name is unique per project because all three share one agent dir.
test.describe("mcp servers", () => {
  test("adds, disables and removes a server in mcp.json", async ({
    page,
  }, testInfo) => {
    const state = JSON.parse(readFileSync(STATE_FILE, "utf8")) as ServerState;
    const readServers = () =>
      JSON.parse(readFileSync(join(state.agentDir, "mcp.json"), "utf8"))
        .mcpServers;
    const name = `e2e-${testInfo.project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    const row = page.locator(`[data-mcp-server="${name}"]`);

    await page.goto("/settings?section=mcpServers");
    await page.locator("[data-mcp-add]").click();
    await page.locator('[data-mcp-field="name"]').fill(name);
    await page.locator('[data-mcp-field="transport"]').selectOption("http");
    await page
      .locator('[data-mcp-field="url"]')
      .fill("https://example.com/mcp");
    await page
      .locator('[data-mcp-field="headers"]')
      .fill("Authorization=Bearer secret-token");
    await page.locator("[data-mcp-save]").click();

    await expect(row).toContainText("https://example.com/mcp");
    expect(readServers()[name]).toEqual({
      url: "https://example.com/mcp",
      headers: { Authorization: "Bearer secret-token" },
    });

    // A reload shows the saved header masked, never the token.
    await page.reload();
    await row.locator("[data-mcp-edit]").click();
    await expect(page.locator('[data-mcp-field="headers"]')).toHaveValue(
      "Authorization=********",
    );
    await page.locator("[data-mcp-cancel]").click();

    await row.locator(".settings-toggle").click();
    await expect
      .poll(() => readServers()[name]?.enabled)
      .toBe(false);
    expect(readServers()[name].headers.Authorization).toBe(
      "Bearer secret-token",
    );

    await row.locator("[data-mcp-remove]").click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Remove" })
      .click();
    await expect(row).toHaveCount(0);
    expect(readServers()[name]).toBeUndefined();
  });
});
