import { createHash } from "node:crypto";
import { createServer, type IncomingMessage, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import type { Duplex } from "node:stream";
import { collapseScratchpad, expect, isMobileLayout, openCommandMenu, test } from "../lib/test";
import { api, removeServer, seedSession, signIn, startQuietServer } from "../lib/machines";
import { assistantTextEntry, buildSession, realWorkingDir } from "../lib/sessions";
import type { StartedServer } from "../lib/server";

// See "Back and forward in WebKit" in docs/dev/e2e-testing.md.
test.use({ serviceWorkers: "block" });

const TOKEN = "e2e-dummy-token";
const SESSION = "previews.jsonl";

// Shows "live" once its WebSocket answers.
const APP_PAGE = `<!doctype html><title>Trail app</title><h1>Trails</h1><p id="socket">waiting</p>
<input id="field"> <a href="/two">Another page</a>
<script>
  const socket = new WebSocket("ws://" + location.host + "/live?token=the-apps-own");
  socket.onmessage = (event) => { document.getElementById("socket").textContent = event.data; };
</script>`;

test.describe("previews of running apps", () => {
  let server: StartedServer;
  let app: Server;
  let appPort: number;
  let requests: IncomingMessage[];
  let sockets: Duplex[];

  test.beforeEach(async ({ page }, testInfo) => {
    requests = [];
    sockets = [];
    app = createServer((request, response) => {
      requests.push(request);
      response.setHeader("Content-Type", "text/html");
      response.setHeader("Set-Cookie", [
        "pi_token=evil; Path=/",
        "pi_token=; Path=/; Max-Age=0",
        "theme=dark; Path=/",
      ]);
      response.setHeader("Clear-Site-Data", '"cookies"');
      response.end(APP_PAGE);
    });
    app.on("upgrade", (request, socket) => {
      requests.push(request);
      sockets.push(socket);
      const accept = createHash("sha1")
        .update(`${request.headers["sec-websocket-key"]}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
        .digest("base64");
      socket.write(
        "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n" +
          `Sec-WebSocket-Accept: ${accept}\r\n\r\n`,
      );
      socket.write(Buffer.concat([Buffer.from([0x81, 4]), Buffer.from("live")]));
      socket.on("error", () => {});
    });
    await new Promise<void>((resolve) => app.listen(0, "127.0.0.1", resolve));
    appPort = (app.address() as AddressInfo).port;
    server = await startQuietServer(`agent-previews-${testInfo.workerIndex}`, {
      token: TOKEN,
      env: { SHELL: "/bin/sh" },
      prepare: (dir) => {
        const link = `[the trail app](http://localhost:${appPort}/trails?max=8)`;
        seedSession(dir, SESSION, realWorkingDir(), `Look at ${link}`);
      },
    });
    await signIn(page, server, TOKEN);
  });

  test.afterEach(async () => {
    if (app) stopApp();
    await removeServer(server);
  });

  // Node leaves WebSockets open when their server closes.
  function stopApp() {
    app.close();
    app.closeAllConnections();
    for (const socket of sockets) socket.destroy();
  }

  test("shows an app without giving it the sign-in, until it is closed", async ({
    page,
    browser,
  }, testInfo) => {
    await page.goto(`${server.baseURL}/settings?section=previews`);
    const settings = page.locator("[data-preview-settings]");
    await expect(settings.locator("[data-preview-switch]")).not.toBeChecked();
    await expect(settings.locator("form")).toHaveCount(0);
    const refused = await api(server, TOKEN, "/api/previews", {
      body: { action: "open", appPort },
    });
    expect(refused.status).toBe(403);

    await settings.locator(".settings-toggle").click();
    await settings.getByLabel("Port", { exact: true }).fill(new URL(server.baseURL).port);
    await settings.locator("[data-preview-add]").click();
    await expect(settings.getByRole("alert")).toHaveText(
      "This port belongs to pi-web. Enter the port of your app.",
    );
    await settings.getByLabel("Port", { exact: true }).fill(String(appPort));
    await settings.locator("[data-preview-add]").click();
    const row = settings.locator(`[data-preview="${appPort}"]`);
    await expect(row.locator("[data-preview-status]")).toHaveText(`Running on port ${appPort}`);

    if (testInfo.project.use.hasTouch) {
      for (const button of await settings.locator(".settings-link").all()) {
        expect((await button.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      }
    }

    const [preview] = await Promise.all([page.waitForEvent("popup"), row.getByRole("link").click()]);
    await expect(preview.getByRole("heading")).toHaveText("Trails");
    await expect(preview.locator("#socket")).toHaveText("live");
    expect(new URL(preview.url()).port).not.toBe(String(appPort));
    expect(requests.some((request) => request.headers.upgrade === "websocket")).toBe(true);
    for (const request of requests) {
      expect(request.headers.cookie ?? "").not.toContain("pi_token");
    }

    // The app's page cannot use pi-web, and did not sign the browser out.
    const answer = await preview.evaluate(async (url) => {
      try {
        return (await fetch(url, { credentials: "include" })).status;
      } catch {
        return "blocked";
      }
    }, `${server.baseURL}/api/sessions`);
    expect(answer).toBe("blocked");
    await page.reload();
    await expect(row).toBeVisible();

    const stranger = await browser.newContext();
    expect((await stranger.request.get(preview.url())).status()).toBe(401);
    await stranger.close();

    stopApp();
    await page.reload();
    await expect(row.locator("[data-preview-status]")).toHaveText(`Not running, port ${appPort}`);
    expect((await preview.reload())?.status()).toBe(502);

    await row.locator("[data-preview-close]").click();
    await expect(settings.locator("[data-preview-empty]")).toBeVisible();
    await expect(preview.reload()).rejects.toThrow();
  });

  test("shows an app beside the chat, or on the whole screen of a phone", async ({ page }) => {
    await collapseScratchpad(page);
    const open = () => page.goto(`${server.baseURL}/session?id=${SESSION}`);
    const link = page.locator("#messages").getByRole("link", { name: "the trail app" }).first();
    await open();
    await expect(link).toBeVisible();
    await expect(page.locator('[data-action="open-preview"]')).toHaveCount(0);

    // Open pages notice at once that previews were turned on.
    await api(server, TOKEN, "/api/previews", { body: { action: "switch", on: true } });
    await expect(page.locator('[data-action="open-preview"]')).not.toHaveCount(0);
    await link.click();

    const mobile = await isMobileLayout(page);
    const place = mobile
      ? page.getByRole("dialog", { name: "Preview" })
      : page.locator("#right-sidebar");
    const outer = place.frameLocator("iframe");
    const shown = outer.frameLocator("iframe");
    await expect(shown.getByRole("heading")).toHaveText("Trails");
    await expect(shown.locator("#socket")).toHaveText("live");
    expect(requests.map(({ url }) => url)).toContain("/trails?max=8");
    for (const request of requests) {
      expect(request.headers.cookie ?? "").not.toContain("pi_token");
    }

    const width = page.viewportSize()!.width;
    const box = (await place.locator("iframe").boundingBox())!;
    if (mobile) {
      expect(box.width).toBe(width);
    } else {
      expect(box.width).toBeGreaterThan(400);
      const chat = (await page.locator("#content-container").boundingBox())!;
      expect(chat.width).toBeGreaterThanOrEqual(320);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      // On a sideways iPad there is no room for the project list as well.
      const list = page.locator("#sidebar");
      if (width < 1200) await expect(list).toBeHidden();
      else await expect(list).toBeVisible();
      await page.locator('[data-pane="scratchpad"]').click();
      await expect(list).toBeVisible();
      await page.locator('[data-pane="preview"]').click();
    }

    // The app cannot take the user away from pi-web.
    const address = page.url();
    await shown.locator("body").evaluate(() => {
      try {
        window.top!.location.href = "about:blank";
      } catch {
        /* refused */
      }
    });
    await expect(place).toBeVisible();
    expect(page.url()).toBe(address);

    stopApp();
    await expect(place.getByText("is not running")).toBeVisible();
    await place.getByRole("button", { name: "Ask pi to start it" }).click();
    await expect(page.locator("#pi-chat-message")).toHaveValue(
      `Start the app on port ${appPort}, please.`,
    );
    await new Promise<void>((resolve) => app.listen(appPort, "127.0.0.1", resolve));
    if (mobile) await openCommandMenu(page, '[data-action="open-preview"]');
    await expect(shown.getByRole("heading")).toHaveText("Trails");

    if (mobile) await api(server, TOKEN, "/api/previews", { body: { action: "close", appPort } });
    else await place.locator("[data-preview-end]").click();
    await expect(place.getByText("See your running app here")).toBeVisible();
    if (mobile) await place.getByRole("button", { name: "Close", exact: true }).click();
    else await page.locator("#close-right-sidebar").click();
    await expect(place).toBeHidden();
    await expect(link).toBeVisible();
  });

  test("gets the keyboard only when the user goes into the app", async ({ page }, testInfo) => {
    await collapseScratchpad(page);
    await api(server, TOKEN, "/api/previews", { body: { action: "switch", on: true } });
    await api(server, TOKEN, "/api/previews", { body: { action: "open", appPort } });
    await page.goto(`${server.baseURL}/session?id=${SESSION}`);
    test.skip(await isMobileLayout(page), "the sheet covers everything else to type into");
    await openCommandMenu(page, '[data-action="open-preview"]');
    const sidebar = page.locator("#right-sidebar");
    const field = sidebar.frameLocator("iframe").frameLocator("iframe").locator("#field");
    const chat = page.locator("#pi-chat-message");
    const touch = Boolean(testInfo.project.use.hasTouch);
    const stealFocus = () => field.evaluate((element) => element.focus());
    const typeInChatWhileTheAppCalls = async () => {
      await chat.fill("");
      if (touch) await chat.tap();
      else await chat.click();
      await page.keyboard.type("abc");
      await stealFocus();
      await expect(chat).toBeFocused();
      await page.keyboard.type("def");
      await expect(chat).toHaveValue("abcdef");
      await expect(field).toHaveValue("");
    };

    await expect(field).toBeVisible();
    await typeInChatWhileTheAppCalls();
    await page.locator('[data-pane="artifacts"]').click();
    await typeInChatWhileTheAppCalls();
    await page.locator('[data-pane="preview"]').click();

    if (touch) await field.tap();
    else await field.click();
    await page.keyboard.type("in the app");
    await expect(field).toHaveValue("in the app");
    await field.fill("");
    await typeInChatWhileTheAppCalls();

    // On touch devices the terminal waits for a tap, because of the keyboard.
    await page.locator("#toggle-terminal-btn").click();
    await expect(page.locator(".terminal-screen")).toHaveAttribute("data-terminal-state", "open");
    if (touch) await page.locator(".terminal-screen").tap();
    const terminal = page.locator(".xterm-helper-textarea");
    await expect(terminal).toBeFocused();
    await stealFocus();
    await expect(terminal).toBeFocused();

    if (!touch) {
      await sidebar.locator("[data-preview-end]").focus();
      await page.keyboard.press("Tab");
      await expect(field).toBeFocused();
      await page.keyboard.type("by Tab");
      await expect(field).toHaveValue("by Tab");
    }
  });

  test("leaves no step behind for Back when its sheet closes", async ({ page }) => {
    await collapseScratchpad(page);
    await api(server, TOKEN, "/api/previews", { body: { action: "switch", on: true } });
    await api(server, TOKEN, "/api/previews", { body: { action: "open", appPort } });
    await page.goto(`${server.baseURL}/settings`);
    await page.goto(`${server.baseURL}/session?id=${SESSION}`);
    test.skip(!(await isMobileLayout(page)), "there is a sheet on mobile layouts only");
    await openCommandMenu(page, '[data-action="open-preview"]');
    const sheet = page.getByRole("dialog", { name: "Preview" });
    const shown = sheet.frameLocator("iframe").frameLocator("iframe");
    await shown.getByRole("link", { name: "Another page" }).click();
    await expect.poll(() => requests.map(({ url }) => url)).toContain("/two");
    await expect(shown.locator("#socket")).toHaveText("live");
    await sheet.getByRole("button", { name: "Close", exact: true }).click();
    await expect(sheet).toBeHidden();
    await expect.poll(() => page.evaluate(() => Boolean(history.state?.__piSheet))).toBe(false);
    await page.goBack();
    await expect(page).toHaveURL(`${server.baseURL}/settings`);
  });

  test("is at least 480 px wide, and the project list hides only when it has to", async ({ page }) => {
    await collapseScratchpad(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await api(server, TOKEN, "/api/previews", { body: { action: "switch", on: true } });
    await api(server, TOKEN, "/api/previews", { body: { action: "open", appPort } });
    await page.goto(`${server.baseURL}/session?id=${SESSION}`);
    await page.locator("#toggle-right-sidebar-btn").click();
    await page.locator('#right-sidebar [data-pane="preview"]').click();
    const list = page.locator("#sidebar");
    const width = async (selector: string) => (await page.locator(selector).boundingBox())!.width;
    for (const [window, listShown] of [
      [1280, true],
      [1200, true],
      [1092, true],
      [1080, false],
      [920, false],
      [901, false],
    ] as const) {
      await page.setViewportSize({ width: window, height: 800 });
      await expect(list).toBeVisible({ visible: listShown });
      await expect.poll(() => width("#right-sidebar"), `${window}`).toBeGreaterThanOrEqual(480);
      expect(await width("#content-container"), `${window}`).toBeGreaterThanOrEqual(320);
      const box = (await page.locator("#right-sidebar").boundingBox())!;
      expect(box.x + box.width, `${window}`).toBeLessThanOrEqual(window);
    }
  });

  test("shares the right side with Files", async ({ page }) => {
    await collapseScratchpad(page);
    await api(server, TOKEN, "/api/previews", { body: { action: "switch", on: true } });
    await api(server, TOKEN, "/api/previews", { body: { action: "open", appPort } });
    await page.goto(`${server.baseURL}/session?id=${SESSION}`);
    const sidebar = page.locator("#right-sidebar");
    const files = page.getByRole("tabpanel", { name: "Files" });
    const pagesLoaded = () => requests.filter(({ url }) => url === "/").length;

    if (await isMobileLayout(page)) {
      // Files is a drawer and Preview a sheet; closing the sheet leads back to it.
      await page.locator("#toggle-right-sidebar-btn").click();
      await sidebar.locator('[data-pane="files"]').click();
      await expect(files).toBeVisible();
      await expect(sidebar.locator('[data-pane="preview"]')).toHaveCount(0);
      await page.locator("#close-right-sidebar").click();
      await openCommandMenu(page, '[data-action="open-preview"]');
      const sheet = page.getByRole("dialog", { name: "Preview" });
      const app = sheet.frameLocator("iframe").frameLocator("iframe");
      await expect(app.getByRole("heading")).toHaveText("Trails");
      await sheet.getByRole("button", { name: "Close", exact: true }).click();
      await expect(sheet).toBeHidden();
      await page.locator("#toggle-right-sidebar-btn").click();
      await expect(files).toBeVisible();
      return;
    }

    const list = page.locator("#sidebar");
    const width = async () => (await sidebar.boundingBox())!.width;
    const app = sidebar.frameLocator("iframe").frameLocator("iframe");
    await page.locator("#toggle-right-sidebar-btn").click();
    await sidebar.locator('[data-pane="files"]').click();
    await expect(files).toBeVisible();
    await expect(list).toBeVisible();
    await expect.poll(width).toBe(320);

    for (let round = 0; round < 2; round++) {
      await sidebar.locator('[data-pane="preview"]').click();
      await expect(files).toHaveCount(0);
      await expect(app.getByRole("heading")).toHaveText("Trails");
      await expect.poll(width).toBeGreaterThan(400);
      // Only a sideways iPad has no room for the project list as well.
      if (page.viewportSize()!.width < 1200) await expect(list).toBeHidden();
      else await expect(list).toBeVisible();

      await sidebar.locator('[data-pane="files"]').click();
      await expect(files).toBeVisible();
      await expect(app.getByRole("heading")).toBeHidden();
      await expect(list).toBeVisible();
      await expect.poll(width).toBe(320);
    }
    expect(pagesLoaded()).toBe(1);
  });

  test("notices that previews were turned on while the page was still connecting", async ({
    page,
  }) => {
    let connect = () => {};
    const mayConnect = new Promise<void>((resolve) => (connect = resolve));
    let waiting = 0;
    await page.route(/\/events\?.*__all__|\/api\/machines\/events/, async (route) => {
      waiting++;
      await mayConnect;
      await route.continue();
    });
    await collapseScratchpad(page);
    const listed = page.waitForResponse((response) => response.url().endsWith("/api/previews"));
    await page.goto(`${server.baseURL}/session?id=${SESSION}`);
    await listed;
    await expect.poll(() => waiting).toBeGreaterThan(0);
    await api(server, TOKEN, "/api/previews", { body: { action: "switch", on: true } });
    connect();
    await openCommandMenu(page, '[data-action="open-preview"]');
  });

  test("comes up when pi shows an app, with a button under the answer", async ({ page }) => {
    const id = "shown.jsonl";
    const { entries, lastId } = buildSession({ cwd: realWorkingDir() });
    const message = (entryId: string, parentId: string, body: object) => ({
      type: "message",
      id: entryId,
      parentId,
      timestamp: new Date().toISOString(),
      message: { timestamp: Date.now(), ...body },
    });
    entries.push(
      message("call", lastId, {
        role: "assistant",
        content: [
          {
            type: "toolCall",
            id: "show-1",
            name: "pi_web_show_preview",
            arguments: { port: appPort, title: "Trail app", path: "/trails" },
          },
        ],
      }) as never,
      message("result", "call", {
        role: "toolResult",
        toolCallId: "show-1",
        content: [{ type: "text", text: "shown" }],
        isError: false,
      }) as never,
      assistantTextEntry("result", "The filter works.").entry as never,
    );
    seedSession(server.sessionsDir, id, realWorkingDir(), "Show me the page", entries);
    await collapseScratchpad(page);
    await page.goto(`${server.baseURL}/session?id=${id}`);
    await expect(page.locator("#messages")).toContainText("The filter works.");
    const button = page.getByRole("button", { name: "Trail app Open preview" });
    await expect(button).toHaveCount(0);
    await api(server, TOKEN, "/api/previews", { body: { action: "switch", on: true } });
    await expect(button).toBeVisible();
    // It comes after the page has scrolled to the end, and must not end up below it.
    await expect
      .poll(async () => {
        const box = (await button.boundingBox())!;
        const content = (await page.locator("#content").boundingBox())!;
        return box.y + box.height <= content.y + content.height;
      })
      .toBe(true);

    const mobile = await isMobileLayout(page);
    const place = mobile
      ? page.getByRole("dialog", { name: "Preview" })
      : page.locator("#right-sidebar");
    const heading = place.frameLocator("iframe").frameLocator("iframe").getByRole("heading");
    const showAs = (sessionId: string) =>
      api(server, TOKEN, "/api/previews", {
        body: { action: "open", appPort, title: "Trail app", sessionId, path: "/trails", show: true },
      });

    // Only the session on screen brings it up, and never over the chat of a phone.
    await showAs(SESSION);
    await showAs(id);
    if (mobile) {
      await expect
        .poll(async () => (await (await api(server, TOKEN, "/api/previews")).json()).previews.length)
        .toBe(1);
      await expect(place).toBeHidden();
      await button.click();
    }
    await expect(heading).toHaveText("Trails");
    expect(requests.map(({ url }) => url)).toContain("/trails");

    if (!mobile) {
      await page.locator("#close-right-sidebar").click();
      await expect(place).toBeHidden();
      await button.click();
      await expect(heading).toHaveText("Trails");
    }
  });

  test("takes an app away that keeps taking the keyboard", async ({ page }, testInfo) => {
    await collapseScratchpad(page);
    await api(server, TOKEN, "/api/previews", { body: { action: "switch", on: true } });
    await api(server, TOKEN, "/api/previews", { body: { action: "open", appPort } });
    await page.goto(`${server.baseURL}/session?id=${SESSION}`);
    test.skip(await isMobileLayout(page), "the sheet covers everything else to type into");
    await openCommandMenu(page, '[data-action="open-preview"]');
    const sidebar = page.locator("#right-sidebar");
    const field = sidebar.frameLocator("iframe").frameLocator("iframe").locator("#field");
    const chat = page.locator("#pi-chat-message");
    const message = sidebar.getByText("kept taking the keyboard");

    // Not focus(): the pointer would stay on the app, as if the user were in it.
    const goToChat = () => (testInfo.project.use.hasTouch ? chat.tap() : chat.click());

    // Twice is what a login page does.
    await expect(field).toBeVisible();
    await goToChat();
    for (let i = 0; i < 2; i++) {
      await field.evaluate((element) => element.focus());
      await expect(chat).toBeFocused();
    }
    await expect(message).toHaveCount(0);

    for (let round = 0; round < 2; round++) {
      await goToChat();
      await field.evaluate((element) => {
        setInterval(() => element.focus(), 50);
      });
      await expect(message).toBeVisible();
      await expect(sidebar.locator("iframe")).toHaveCount(0);
      await expect(chat).toBeFocused();
      await page.keyboard.type("all mine");
      await expect(chat).toHaveValue(/all mine$/);
      await sidebar.getByRole("button", { name: "Show again" }).click();
      await expect(field).toBeVisible();
      await expect(message).toHaveCount(0);
    }
  });
});
