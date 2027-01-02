import type { Page } from "@playwright/test";
import { test, expect, openFixtureSession } from "../lib/test";

const SEASONAL = ["christmas-2026", "2027-new-year"];
const THEMES = ["dark", "light", "nord", "dracula", ...SEASONAL];

interface Paint {
  selector: string;
  pseudo?: string;
  property: "color" | "backgroundColor";
}

/**
 * Contrast between two painted colors in every built-in theme. The theme changes
 * only on this page, and all in one step, so that a theme change by another test
 * on the shared server cannot get in between.
 */
async function contrastPerTheme(page: Page, front: Paint, back: Paint) {
  for (const theme of SEASONAL) await page.addStyleTag({ url: `/themes/${theme}.css` });
  await page.addStyleTag({ content: "*, *::before { transition: none !important; }" });
  return page.evaluate(
    ({ themes, front, back }) => {
      const canvas = document.createElement("canvas").getContext("2d")!;
      const luminance = ({ selector, pseudo, property }: Paint) => {
        let element = document.querySelector(selector)!;
        // What is seen behind a transparent element is the background of one around it.
        const isTransparent = () =>
          property === "backgroundColor" &&
          !pseudo &&
          getComputedStyle(element).backgroundColor === "rgba(0, 0, 0, 0)";
        while (isTransparent() && element.parentElement) element = element.parentElement;
        // A see-through text lets what was painted before it shine through: paint the back first.
        canvas.globalAlpha = property === "color" ? Number(getComputedStyle(element, pseudo).opacity) : 1;
        canvas.fillStyle = getComputedStyle(element, pseudo)[property];
        canvas.fillRect(0, 0, 1, 1);
        const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map((value) => {
          const channel = value / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const shown = document.documentElement.dataset.theme;
      const result = themes.map((theme) => {
        document.documentElement.dataset.theme = theme;
        const [dark, light] = [luminance(back), luminance(front)].sort((a, b) => a - b);
        return { theme, contrast: (light + 0.05) / (dark + 0.05) };
      });
      document.documentElement.dataset.theme = shown;
      return result;
    },
    { themes: THEMES, front, back },
  );
}

for (const { side, tab, bar } of [
  { side: "left", tab: ".sidebar-tab", bar: ".sidebar-tabbar" },
  { side: "right", tab: ".right-sidebar-tab", bar: ".right-sidebar-header" },
]) {
  test(`inactive tab names in the ${side} sidebar are readable in every theme`, async ({
    page,
  }) => {
    await openFixtureSession(page, "demo");
    const measured = await contrastPerTheme(
      page,
      { selector: `${tab}:not(.active)`, property: "color" },
      { selector: bar, property: "backgroundColor" },
    );
    expect(measured.filter(({ contrast }) => contrast < 4.5)).toEqual([]);
  });
}

test("side panels that are not in use are readable in every theme", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("pi-web:v1:left-sidebar-tab", "sessions"));
  await openFixtureSession(page, "demo");
  await page.mouse.move(700, 400);
  const openSession = ".sidebar-session-row--active";
  for (const [panel, selector] of [
    ["#sidebar", "#tree-status"],
    [openSession, `${openSession} .sidebar-session-title`],
    [openSession, `${openSession} .sidebar-session-meta`],
    [openSession, `${openSession} .sidebar-session-model`],
    ["#right-sidebar", ".scratchpad-textarea"],
    ["#right-sidebar", ".scratchpad-status"],
  ]) {
    await expect(page.locator(selector).first()).toBeAttached();
    const measured = await contrastPerTheme(
      page,
      { selector, property: "color" },
      { selector: panel, property: "backgroundColor" },
    );
    // The seasonal themes paint the open session with a gradient, which has no one color.
    const solid = measured.filter(({ theme }) => panel !== openSession || !SEASONAL.includes(theme));
    expect(solid.filter(({ contrast }) => contrast < 4.5), selector).toEqual([]);
  }
});

test("the small texts in the message box are readable in every theme", async ({ page }) => {
  await openFixtureSession(page, "demo");
  for (const selector of [".pi-chat-cwd", ".pi-chat-focus-shortcut"]) {
    await expect(page.locator(selector)).toBeAttached();
    const measured = await contrastPerTheme(
      page,
      { selector, property: "color" },
      { selector: ".pi-chat-shell", property: "backgroundColor" },
    );
    expect(measured.filter(({ contrast }) => contrast < 4.5), selector).toEqual([]);
  }
});

test("the knob of a switched-on setting is visible in every theme", async ({ page }) => {
  await page.goto("/settings?section=appearance");
  const input = page.locator(".settings-toggle input").first();
  await expect(input).toBeAttached();
  // Only on this page: without a change event nothing is saved.
  await input.evaluate((element: HTMLInputElement) => (element.checked = true));
  const slider = ".settings-toggle input:checked + .slider";
  const measured = await contrastPerTheme(
    page,
    { selector: slider, pseudo: "::before", property: "backgroundColor" },
    { selector: slider, property: "backgroundColor" },
  );
  expect(measured.filter(({ contrast }) => contrast < 3)).toEqual([]);
});

test("what the website says is readable in every theme, and Undo also in one that pi spoiled", async ({
  page,
}) => {
  await page.route(
    (address) => address.pathname === "/settings",
    async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(
        "<head>",
        '<head><meta name="pi-web-service" content="1">',
      );
      await route.fulfill({ response, body });
    },
  );
  const day = Date.UTC(2027, 0, 7, 12);
  await page.route("**/api/machines", (route) =>
    route.fulfill({
      json: {
        self: null,
        machines: [{ id: "studio", name: "studio", status: "ready" }],
        namesNotice: true,
        displayNotice: true,
        deletion: { at: day, firm: false, mine: false, others: false },
      },
    }),
  );
  const change = { machines: ["studio"], key: "pi-web-theme", value: "light", before: "dark" };
  await page.route("**/api/display-changes", (route) =>
    route.fulfill({ json: { total: 1, changes: [{ ...change, id: "a", canUndo: true }] } }),
  );
  await page.goto("/settings?section=language");
  const undo = ".display-change-undo";
  const changes = [".display-changes h2", ".display-changes li p", undo, `${undo} + button`];
  const others = [".terminal-new h2", ".terminal-new p", "#deletion-title", ".deletion-notice p"];
  const unreadable = async (selector: string) => {
    await expect(page.locator(selector).first()).toBeVisible();
    const measured = await contrastPerTheme(
      page,
      { selector, property: "color" },
      { selector, property: "backgroundColor" },
    );
    return measured.filter(({ contrast }) => contrast < 4.5);
  };
  for (const selector of [...changes, ...others]) {
    expect(await unreadable(selector), selector).toEqual([]);
  }
  await page.addStyleTag({
    content: "[data-theme] { --text: #777; --body-bg: #777; --sheet-bg: #777; --accent: #777; }",
  });
  for (const selector of changes) expect(await unreadable(selector), selector).toEqual([]);
});
