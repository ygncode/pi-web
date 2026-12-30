import { createServer } from "node:http";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { AddressInfo } from "node:net";
import type { Page } from "@playwright/test";
import { fakeVisualViewport, setVisualViewport } from "../lib/keyboard";
import { startServer, stopServerAndWait, type StartedServer } from "../lib/server";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";
import { collapseScratchpad, expect, isMobileLayout, openCommandMenu, test } from "../lib/test";

// A real shell in the browser (docs/architecture/terminal.md). Every test has its
// own server: the setting is server-wide, and turning it off ends every shell.

const SETTING = "pi-web:v1:terminal:enabled";

// On WebKit the service worker hides requests from page.route().
test.use({ serviceWorkers: "block" });

test.describe("terminal", () => {
  let server: StartedServer;
  let id: string;

  test.beforeEach(async ({ page }, testInfo) => {
    const slug = testInfo.testId.replace(/\W/g, "");
    server = await startServer(`terminal-${slug}`, {
      env: { SHELL: "/bin/sh", HOME: mkdtempSync(join(tmpdir(), "pi-web-e2e-home-")), PS1: "$ " },
    });
    // At night the sleeping cat covers the page.
    const saved = await page.request.post(`${server.baseURL}/api/settings`, {
      data: { settings: { "pi-web:v1:cat:enabled": "false" } },
    });
    expect(saved.ok()).toBe(true);
    id = writeIdleSession(
      server.sessionsDir,
      uniqueSessionName(testInfo, "terminal"),
      buildSession({ cwd: realWorkingDir() }).entries,
    );
    await fakeVisualViewport(page);
    await collapseScratchpad(page);
  });

  test.afterEach(() => stopServerAndWait(server));

  async function setTerminal(page: Page, on: boolean) {
    const saved = await page.request.post(`${server.baseURL}/api/settings`, {
      data: { settings: { [SETTING]: String(on) } },
    });
    expect(saved.ok()).toBe(true);
  }

  async function openSession(page: Page) {
    await page.goto(`${server.baseURL}/session?id=${id}`);
    await expect(page.locator("#messages")).toContainText("Initial reply.");
  }

  async function openTerminal(page: Page) {
    if (await isMobileLayout(page)) await openCommandMenu(page, '[data-action="open-terminal"]');
    else await page.locator("#toggle-terminal-btn").click();
    await expect(screen(page)).toHaveAttribute("data-terminal-state", "open");
  }

  const screen = (page: Page) => page.locator(".terminal-screen");
  const rows = (page: Page) => page.locator(".terminal-screen .xterm-rows");

  async function type(page: Page, line: string) {
    await screen(page).click();
    await expect(page.locator(".xterm-helper-textarea")).toBeFocused();
    await page.keyboard.type(line);
    await page.keyboard.press("Enter");
  }

  const terminals = async (page: Page) =>
    (await (await page.request.get(`${server.baseURL}/api/terminals`)).json()).terminals;

  test("is there from the start, and Settings turns it off", async ({ page }) => {
    await openSession(page);
    expect(await terminals(page)).toEqual([]); // nothing starts by itself
    await openTerminal(page);
    await type(page, "echo $((40+2))");
    await expect(rows(page)).toContainText("42");

    await page.goto(`${server.baseURL}/settings?section=terminal`);
    await expect(page.locator(`[data-setting="${SETTING}"]`)).toBeChecked();
    await page.locator(".settings-toggle").click();
    await expect.poll(async () => (await page.request.get(`${server.baseURL}/api/terminals`)).status()).toBe(403);
    await openSession(page);
    await expect(page.locator("#toggle-terminal-btn")).toHaveCount(0);
    await expect(page.locator('[data-action="open-terminal"]')).toHaveCount(0);
  });

  test("its button leaves the title room in a narrow desktop window", async ({ page }) => {
    await openSession(page);
    test.skip(await isMobileLayout(page), "the button is only on desktop layouts");
    await page.setViewportSize({ width: 901, height: 700 });
    const box = async (selector: string) => (await page.locator(selector).boundingBox())!;
    await page.locator("#session-header-title").evaluate((title) => {
      title.textContent = "A long session name that needs all the room it can get ".repeat(3);
    });
    const [left, title, right] = await Promise.all(
      [".session-header-left", "#session-header-title", ".session-header-right"].map(box),
    );
    expect(left.x + left.width).toBeLessThanOrEqual(title.x);
    expect(title.x + title.width).toBeLessThanOrEqual(right.x);
    expect(right.x + right.width).toBeLessThanOrEqual(901);
  });

  test("keeps running while the page is away, and ends when asked", async ({ page }) => {
    await setTerminal(page, true);
    await openSession(page);
    await openTerminal(page);
    await type(page, "kept=$((40+2)); echo first");
    await page.reload();
    await openTerminal(page);
    await expect(rows(page)).toContainText("first");
    await type(page, "echo again $kept");
    await expect(rows(page)).toContainText("again 42");
    expect(await terminals(page)).toHaveLength(1);

    if (await isMobileLayout(page)) {
      await page.locator(".terminal-bar").getByRole("button", { name: "More" }).click();
      await page.getByRole("menuitem", { name: "End terminal" }).click();
    } else await page.getByRole("button", { name: "End terminal" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "End terminal" }).click();
    await expect(screen(page)).toHaveCount(0);
    expect(await terminals(page)).toHaveLength(0);
  });

  test("lies on the sheet without a box of its own", async ({ page }) => {
    await openSession(page);
    await openTerminal(page);
    const backgrounds = await page
      .locator(".terminal-screen")
      .locator(".xterm, .xterm-viewport, .xterm-scrollable-element, .xterm-screen, .xterm-rows")
      .evaluateAll((layers) => layers.map((layer) => getComputedStyle(layer).backgroundColor));
    expect(backgrounds.length).toBeGreaterThanOrEqual(4);
    expect(new Set(backgrounds)).toEqual(new Set(["rgba(0, 0, 0, 0)"]));
  });

  test("closes after exit, and shows the chat again", async ({ page }) => {
    await setTerminal(page, true);
    await openSession(page);
    await openTerminal(page);
    await type(page, "exit");
    await expect(screen(page)).toHaveCount(0);
    await expect(page.locator("#messages")).toContainText("Initial reply.");
    await expect(page.locator("#pi-chat-message")).toBeVisible();
  });

  test("turning it off ends the shells and closes open panels", async ({ page }) => {
    await setTerminal(page, true);
    await openSession(page);
    await openTerminal(page);
    await setTerminal(page, false);
    await expect(screen(page)).toHaveCount(0);
    await expect(page.locator("#toggle-terminal-btn")).toHaveCount(0);
    await setTerminal(page, true);
    expect(await terminals(page)).toHaveLength(0);
  });

  test("comes back after the connection was lost", async ({ page }) => {
    let drop = () => {};
    await page.routeWebSocket(/\/api\/terminals\/socket/, (socket) => {
      const upstream = socket.connectToServer();
      drop = () => {
        void upstream.close();
        void socket.close();
      };
    });
    await setTerminal(page, true);
    await openSession(page);
    await openTerminal(page);
    await type(page, "echo before");
    await expect(rows(page)).toContainText("before");
    drop();
    await expect(page.getByText("Connection lost. Reconnecting…")).toBeVisible();
    await expect(screen(page)).toHaveAttribute("data-terminal-state", "open");
    await type(page, "echo after");
    await expect(rows(page)).toContainText("after");
    await expect(rows(page)).toContainText("before");
  });

  test("the update window counts it, and does not end one opened meanwhile", async ({ page }) => {
    const writes: string[] = [];
    await page.route("**/api/version", (route) =>
      route.fulfill({
        json: { current: "v1.0.0", latest: "v1.1.0", hasUpdate: true, isDev: false, canRestart: true },
      }),
    );
    await page.route(/\/api\/(update|restart)$/, (route) => {
      writes.push(new URL(route.request().url()).pathname);
      return route.fulfill({ status: 500, json: { error: "made up" } });
    });
    const start = async () => {
      const started = await page.request.post(`${server.baseURL}/api/terminals`, {
        data: { sessionId: id, cols: 80, rows: 24 },
        headers: { Origin: server.baseURL },
      });
      expect(started.status()).toBe(201);
    };
    await setTerminal(page, true);
    await start();
    await openSession(page);
    await openCommandMenu(page, "[data-version-row]");
    const count = (n: number) => page.getByText(`Open terminals that will be ended: ${n}.`);
    await expect(count(1)).toBeInViewport({ ratio: 1 });

    await start();
    const update = page.getByRole("button", { name: "Update & Restart" });
    await update.click();
    await expect(page.getByText("Not updated: a terminal was opened meanwhile.")).toBeInViewport({
      ratio: 1,
    });
    await expect(count(2)).toBeInViewport({ ratio: 1 });
    expect(writes).toEqual([]);
    await update.click();
    await expect(page.getByText("Update failed: made up")).toBeVisible();
    expect(writes).toEqual(["/api/update"]);
  });

  test("another website cannot reach the shell", async ({ page }) => {
    await setTerminal(page, true);
    await openSession(page);
    await openTerminal(page);
    const [{ id: terminal }] = await terminals(page);
    const tryToConnect = (target: string) =>
      page.evaluate(
        (url) =>
          new Promise((resolve) => {
            const socket = new WebSocket(url);
            socket.onopen = () => resolve("connected");
            socket.onclose = () => resolve("refused");
          }),
        target,
      );
    const url = `${server.baseURL.replace("http", "ws")}/api/terminals/socket?cols=80&rows=24&id=${terminal}`;
    expect(await tryToConnect(url)).toBe("connected");

    // Another port of the same host: the browser sends pi-web's cookie from there.
    const website = createServer((_req, res) => res.end("<p>another website</p>"));
    await new Promise<void>((resolve) => website.listen(0, "127.0.0.1", resolve));
    try {
      await page.goto(`http://127.0.0.1:${(website.address() as AddressInfo).port}/`);
      expect(await tryToConnect(url)).toBe("refused");
    } finally {
      website.closeAllConnections();
      website.close();
    }
  });

  test("Escape and other keys go to the program, not to the page", async ({ page }) => {
    await setTerminal(page, true);
    await openSession(page);
    await openTerminal(page);
    await type(page, "cat -v");
    await page.keyboard.press("Escape");
    await page.keyboard.press("Control+k");
    await page.keyboard.press("Enter");
    await expect(rows(page)).toContainText("^[^K");
    await expect(screen(page)).toBeVisible();
    await expect(page.locator("#sessionPalette, #commandPalette").filter({ visible: true })).toHaveCount(0);
  });

  test("two windows: the one that typed last sets the size", async ({ page, context }) => {
    test.skip(await page.evaluate(() => matchMedia("(pointer: coarse)").matches), "resizes the window");
    await setTerminal(page, true);
    await openSession(page);
    await openTerminal(page);
    await type(page, "echo one");
    const other = await context.newPage();
    await other.setViewportSize({ width: 1000, height: 600 });
    await openSession(other);
    await openTerminal(other);
    await expect(rows(other)).toContainText("one");
    await expect(other.getByText("Sized for another window.")).toBeVisible();
    await other.getByRole("button", { name: "Fit to this window" }).click();
    await expect(other.getByText("Sized for another window.")).toHaveCount(0);
    await expect(page.getByText("Sized for another window.")).toBeVisible();
    await type(page, "echo two");
    await expect(rows(other)).toContainText("two");
    await expect(other.getByText("Sized for another window.")).toBeVisible();
  });

  test("selected text goes into the message box, and is not sent", async ({ page }) => {
    await setTerminal(page, true);
    await openSession(page);
    await openTerminal(page);
    await type(page, "clear; echo picked$((40+2))");
    await expect(rows(page)).toContainText("picked42");
    const touch = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);
    if (touch) {
      await page.getByRole("button", { name: "Copy", exact: true }).click();
      await page.locator(".terminal-text").evaluate((element) => {
        const at = element.textContent!.lastIndexOf("picked42");
        const range = document.createRange();
        range.setStart(element.firstChild!, at);
        range.setEnd(element.firstChild!, at + "picked42".length);
        getSelection()!.removeAllRanges();
        getSelection()!.addRange(range);
      });
    } else {
      // By position: xterm.js takes the mouse on a layer above its text.
      const word = (await rows(page).getByText("picked42", { exact: true }).last().boundingBox())!;
      await page.mouse.dblclick(word.x + 20, word.y + word.height / 2);
    }
    await page.getByRole("button", { name: "Add to chat" }).click();
    await expect(page.locator(".pi-chat-attachment-text")).toHaveText("picked42");
    await expect(page.locator("#pi-chat-message")).toBeVisible();
    await expect(page.locator("#messages")).not.toContainText("picked42");
  });

  test("the extra keys of a phone", async ({ page }) => {
    await setTerminal(page, true);
    await openSession(page);
    await openTerminal(page);
    test.skip(
      !(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)),
      "only on touch screens",
    );
    const key = (name: string) => page.locator(".terminal-keys").getByRole("button", { name, exact: true });
    await type(page, "cat -v");
    await key("Esc").tap();
    await key("Up arrow").tap();
    await key("Alt").tap();
    await page.keyboard.type("b");
    await page.keyboard.press("Enter");
    await expect(rows(page)).toContainText("^[^[[A^[b");
    await key("Ctrl").tap();
    await expect(key("Ctrl")).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.type("c");
    await expect(key("Ctrl")).toHaveAttribute("aria-pressed", "false");
    await type(page, "echo stopped $((40+2))");
    await expect(rows(page)).toContainText("stopped 42");
  });

  test("the extra keys fit on narrow phones and are easy to hit", async ({ page }) => {
    await openSession(page);
    test.skip(!(await isMobileLayout(page)), "only on phones");
    await openTerminal(page);
    const boxes = () =>
      page.locator(".terminal-key").evaluateAll((keys) =>
        keys.map((key) => {
          const { left, right, top, width, height } = key.getBoundingClientRect();
          return { left, right, top, width, height, isCut: key.scrollWidth > key.clientWidth };
        }),
      );
    for (const [width, rowCount, minWidth] of [
      [390, 1, 35],
      [360, 1, 33],
      [320, 2, 44],
    ]) {
      await page.setViewportSize({ width, height: 640 });
      await expect.poll(async () => new Set((await boxes()).map(({ top }) => top)).size).toBe(rowCount);
      const keys = await boxes();
      expect(keys).toHaveLength(10);
      for (const key of keys) {
        expect(key.height).toBeGreaterThanOrEqual(44);
        expect(key.width).toBeGreaterThanOrEqual(minWidth);
        expect(key.left).toBeGreaterThanOrEqual(0);
        expect(key.right).toBeLessThanOrEqual(width);
        expect(key.isCut).toBe(false);
      }
    }
  });

  test("a touch phone that claims to have hover gets the extra keys too", async ({ page }) => {
    await page.addInitScript(() => {
      const matchMedia = window.matchMedia.bind(window);
      window.matchMedia = (query) =>
        matchMedia(query.replace("(hover: none)", "(min-width: 99999px)"));
    });
    await setTerminal(page, true);
    await openSession(page);
    test.skip(
      !(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)),
      "only on touch screens",
    );
    await openTerminal(page);
    await expect(page.locator(".terminal-keys").getByRole("button", { name: "Ctrl" })).toBeVisible();
  });

  test("stays above the on-screen keyboard and below no header", async ({ page }) => {
    await setTerminal(page, true);
    await openSession(page);
    await openTerminal(page);
    test.skip(
      !(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)),
      "only on touch screens",
    );
    await screen(page).click();
    const height = Math.round(page.viewportSize()!.height * 0.55);
    await setVisualViewport(page, { height });
    await expect
      .poll(async () => {
        const keys = (await page.locator(".terminal-keys").boundingBox())!;
        return keys.y + keys.height;
      })
      .toBeLessThanOrEqual(height + 1);
    expect((await screen(page).boundingBox())!.height).toBeGreaterThan(40);
    if (await isMobileLayout(page)) {
      // A real tap: it fails when something covers the button.
      await page.locator(".terminal-sheet-panel").getByRole("button", { name: "Close" }).tap();
      await expect(screen(page)).toHaveCount(0);
      expect(await terminals(page)).toHaveLength(1);
    }
  });
});
