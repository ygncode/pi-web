import { expect, openCommandMenu, openFixtureSession } from "../lib/test";
import { testWithLocale as test } from "../lib/locale";

// The server's boot tag decides the first-render language (#132), so each test
// rewrites it for its own page instead of switching the shared server's locale,
// which every parallel spec reads.

test.describe("i18n", () => {
  // Translations are baked into the rendered DOM and are browser-independent,
  // so a single representative project is enough.
  test.beforeEach(({}, testInfo) => {
    test.skip(
      testInfo.project.name !== "Desktop Chrome",
      "rendered translations are browser-independent; run once",
    );
  });

  test("renders the settings page in the selected locale", async ({ page, routeLocale }) => {
    await routeLocale("es");
    await page.goto("/settings");

    // Header title + first section title come straight from t(). Appearance is
    // the default active pane, so its section title renders without clicking.
    await expect(page.locator(".session-header-title")).toHaveText("Ajustes");
    await expect(page.locator(".settings-section-title").first()).toHaveText(
      "Apariencia",
    );
    // The Language section only renders after its sidebar entry is clicked.
    // A label deeper in that form proves the extracted section components
    // (not just the page shell) resolve through t().
    await page.locator('[data-settings-nav="language"]').click();
    await expect(
      page.locator(".settings-row-label .name", { hasText: "Idioma" }).first(),
    ).toBeVisible();
  });

  test("renders the session view in the selected locale", async ({
    page,
    routeLocale,
  }) => {
    await routeLocale("fr");
    await openFixtureSession(page, "demo");

    // Header chrome whose strings differ from English, proving the session
    // components resolve through t().
    await expect(
      page.locator(".session-header-bar [data-manage-projects-btn]"),
    ).toContainText("Gérer les projets");
    await expect(page.locator("#tree-toggle")).toHaveAttribute(
      "aria-label",
      "Basculer l’arbre de session",
    );
  });

  test("the head of the chat and the windows of the menu are translated", async ({ page, routeLocale }) => {
    await routeLocale("de");
    await openFixtureSession(page, "demo");
    const head = page.locator("#header-container");
    for (const text of ["Sitzung:", "Datum:", "Nachrichten:", "Kosten:"]) await expect(head).toContainText(text);
    await expect(head).not.toContainText(/Messages:|Date:|tool results/);
    await expect(page.locator("#pi-chat-expand")).toHaveAttribute("aria-label", /erweitern|vergrößern/i);

    await openCommandMenu(page, '[data-action="fork"]');
    await expect(page.getByRole("dialog", { name: "Ab Nachricht forken" })).toBeVisible();
  });

  test("renders settings in a built-in ASEAN locale", async ({ page, routeLocale }) => {
    // Vietnamese is one of the 8 ASEAN built-ins; proves the new locale files
    // load and resolve through t().
    await routeLocale("vi");
    await page.goto("/settings");

    await expect(page.locator(".session-header-title")).toHaveText("Cài đặt");
    await expect(page.locator(".settings-section-title").first()).toHaveText(
      "Giao diện",
    );
  });

  test("language picker lists every built-in locale", async ({ page }) => {
    await page.goto("/settings");
    await page.locator('[data-settings-nav="language"]').click();

    // 6 original + 8 ASEAN built-ins must all be selectable.
    const codes = await page
      .locator("[data-setting-locale] option")
      .evaluateAll((opts) => opts.map((o) => (o as HTMLOptionElement).value));
    for (const code of [
      "en",
      "es",
      "fr",
      "de",
      "zh",
      "ja",
      "id",
      "ms",
      "vi",
      "th",
      "fil",
      "my",
      "km",
      "lo",
    ]) {
      expect(codes).toContain(code);
    }
  });

  test("falls back to English for the default locale", async ({ page }) => {
    // No routing: the shared server keeps the default English locale.
    await page.goto("/settings");

    await expect(page.locator(".session-header-title")).toHaveText("Settings");
    await expect(page.locator(".settings-section-title").first()).toHaveText(
      "Appearance",
    );
  });
});
