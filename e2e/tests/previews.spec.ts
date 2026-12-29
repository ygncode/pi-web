import { createHash } from "node:crypto";
import { createServer, type IncomingMessage, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import type { Duplex } from "node:stream";
import { test, expect } from "../lib/test";
import { api, removeServer, signIn, startQuietServer } from "../lib/machines";
import type { StartedServer } from "../lib/server";

const TOKEN = "e2e-dummy-token";

// Shows "live" once its WebSocket answers.
const APP_PAGE = `<!doctype html><title>Trail app</title><h1>Trails</h1><p id="socket">waiting</p>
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
    server = await startQuietServer(`agent-previews-${testInfo.workerIndex}`, { token: TOKEN });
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
});
