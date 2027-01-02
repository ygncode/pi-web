import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Locator, Page } from "@playwright/test";
import { activitySession, bash, openSteps } from "../lib/activity";
import { uniqueSessionName, writeIdleSession } from "../lib/sessions";
import { collapseScratchpad, expect, test } from "../lib/test";

// The installed app draws its own title bar, with the window's buttons over the page. The
// browser cannot install the app here, so the test says that it is one, and where the
// buttons are: 80px on the left, as on macOS, and 120px on the right, as on Windows.

const LEFT = 80;
const RIGHT = 120;
const DIALOG = { width: 1280, height: 800 };
const NARROW = { width: 700, height: 800 };

test.use({ serviceWorkers: "block" });
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "Desktop Chrome", "only Chromium has such a title bar");
});

async function open(
  page: Page,
  path: string,
  size: { width: number; height: number },
  isWebsite = false,
) {
  await page.setViewportSize(size);
  await page.addInitScript(() => {
    const original = window.matchMedia.bind(window);
    window.matchMedia = (query) => {
      const list = original(query);
      if (query.includes("window-controls-overlay")) {
        Object.defineProperty(list, "matches", { value: true });
      }
      return list;
    };
  });
  await page.route(
    (address) => ["/settings", "/schedules", "/session"].includes(address.pathname),
    async (route) => {
      const response = await route.fetch();
      const body = (await response.text())
        .replace("<head>", isWebsite ? '<head><meta name="pi-web-service" content="1">' : "<head>")
        .replace(/env\(titlebar-area-x, [^)]*\)/g, `${LEFT}px`)
        .replace(/env\(titlebar-area-width, [^)]*\)/g, `calc(100vw - ${LEFT + RIGHT}px)`);
      await route.fulfill({ response, body });
    },
  );
  await page.goto(path);
  await expect(page.locator("html")).toHaveClass(/\bwco\b/);
}

const region = (part: Locator) =>
  part.evaluate((el) => getComputedStyle(el).getPropertyValue("-webkit-app-region"));

/** How far the first and the last thing in a header are from the sides of `box`. Polled,
    because a sheet slides in. */
const expectInsets = (header: Locator, box: Locator, left: number, right: number) =>
  expect
    .poll(async () => {
      const outer = (await box.boundingBox())!;
      const first = (await header.locator(":scope > :visible").first().boundingBox())!;
      const last = (await header.getByRole("button").last().boundingBox())!;
      return [first.x - outer.x, outer.x + outer.width - last.x - last.width].map(Math.round);
    })
    .toEqual([left, right]);

for (const [name, path, button] of [
  ["Add machine", "/settings?section=machines", "[data-machine-add-button]"],
  ["New schedule", "/schedules", ".schedules-panel .sched-btn-primary"],
]) {
  test(`${name}: a dialog has normal sides, a full sheet leaves the window's buttons free`, async ({
    page,
  }) => {
    await page.route("**/api/machines", (route) =>
      route.fulfill({ json: { self: null, machines: [], displayNotice: false } }),
    );
    await page.route("**/api/machines/code", (route) =>
      route.fulfill({
        json: { command: "curl https://app.example.com/install", expiresAt: Date.now() + 600_000 },
      }),
    );
    // Only the website adds a machine in a sheet, in Settings.
    await open(page, path, DIALOG, name === "Add machine");
    await page.locator(button).first().click();
    const sheet = page.locator(".pi-sheet-panel");
    const header = sheet.locator(".pi-sheet-header");
    await expectInsets(header, sheet, 17, 17); // 16px and the border
    expect(await region(header)).not.toBe("drag");
    expect(await region(sheet)).toBe("no-drag");
    await page.keyboard.press("Escape");
    await expect(sheet).toHaveCount(0);

    await page.setViewportSize(NARROW);
    await page.goto(path);
    await page.locator(button).first().click();
    await expectInsets(header, sheet, LEFT + 16, RIGHT + 4);
    await expect.poll(async () => (await sheet.boundingBox())!.y).toBe(0);
    expect(await region(header)).toBe("drag");
    expect(await region(header.getByRole("button"))).toBe("no-drag");
  });
}

test("Steps ends below the window's buttons, so its title is at the side", async ({
  page,
  sessionsDir,
}, info) => {
  const session = activitySession();
  const call = bash("ls");
  session.assistant([call]);
  session.result(call);
  const id = writeIdleSession(sessionsDir, uniqueSessionName(info, "steps"), session.entries);
  await collapseScratchpad(page);
  await open(page, `/session?id=${encodeURIComponent(id)}`, NARROW);
  await openSteps(page);
  const sheet = page.locator(".steps-sheet-panel");
  await expectInsets(sheet.locator(".pi-sheet-header"), sheet, 16, 4);
  expect(await region(sheet.locator(".pi-sheet-header"))).not.toBe("drag");
});

for (const [name, size, left, right] of [
  ["a dialog", DIALOG, null, null],
  ["a narrow window", NARROW, LEFT + 16, RIGHT + 8],
  ["a low window", { width: 1280, height: 500 }, LEFT + 9, RIGHT + 9],
] as const) {
  test(`the file editor in ${name}`, async ({ page, sessionsDir }, info) => {
    const cwd = mkdtempSync(join(tmpdir(), "pi-web-title-bar-"));
    try {
      writeFileSync(join(cwd, "trail.txt"), "first line\n");
      const id = uniqueSessionName(info, "editor");
      writeIdleSession(sessionsDir, id, activitySession(cwd).entries);
      await collapseScratchpad(page);
      await open(page, `/session?id=${encodeURIComponent(id)}`, size);
      await page.locator("#toggle-right-sidebar-btn").click();
      await page.getByRole("tab", { name: "Files", exact: true }).click();
      const pane = page.getByRole("tabpanel", { name: "Files", exact: true });
      await pane.getByRole("treeitem", { name: "trail.txt", exact: true }).click();
      await pane.getByRole("button", { name: "Edit", exact: true }).click();
      const sheet = page.getByRole("dialog", { name: "trail.txt" });
      const header = sheet.locator(".file-editor-header");
      if (left === null) {
        await expectInsets(header, sheet, 17, 17);
        expect(await region(header)).not.toBe("drag");
        return;
      }
      await expectInsets(header, sheet, left, right);
      await expect.poll(async () => (await sheet.boundingBox())!.y).toBe(0);
      expect(await region(header)).toBe("drag");
      expect(await region(header.getByRole("button").last())).toBe("no-drag");
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  });
}
