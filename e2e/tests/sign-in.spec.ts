import { readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { test, expect, collapseScratchpad } from "../lib/test";
import { removeServer, seedSession, sendMessage, signIn, startQuietServer } from "../lib/machines";
import { launchServer, stopServerAndWait, type StartedServer } from "../lib/server";
import { realWorkingDir } from "../lib/sessions";

// Browsers send cookies to every port of a hostname, so the token must not be in one.

const TOKEN = "e2e-dummy-token";
const SESSION = "sign-in.jsonl";

test.describe("signing in", () => {
  let server: StartedServer;
  let neighbour: Server;
  let neighbourURL: string;
  let neighbourCookies: string[];

  test.beforeEach(async ({ page }, testInfo) => {
    server = await startQuietServer(`agent-sign-in-${testInfo.workerIndex}`, {
      token: TOKEN,
      prepare: (dir) => void seedSession(dir, SESSION, realWorkingDir(), "Behind the token"),
    });
    neighbourCookies = [];
    neighbour = createServer((request, response) => {
      neighbourCookies.push(request.headers.cookie ?? "");
      // Browsers send this one before pi-web's own, because its path is longer.
      response.setHeader("Set-Cookie", "pi_token=foreign; Path=/session");
      response.setHeader("Content-Type", "text/html");
      response.end("<h1>Another program</h1>");
    });
    await new Promise<void>((resolve) => neighbour.listen(0, "127.0.0.1", resolve));
    neighbourURL = `http://127.0.0.1:${(neighbour.address() as AddressInfo).port}/`;
    await collapseScratchpad(page);
  });

  test.afterEach(async () => {
    neighbour?.closeAllConnections();
    neighbour?.close();
    await removeServer(server);
  });

  for (const way of ["link", "form", "cookie of an older version"] as const) {
    test(`with the ${way} works everywhere and hides the token`, async ({ page }) => {
      const sessionURL = `${server.baseURL}/session?id=${SESSION}`;
      if (way === "link") {
        await page.goto(`${sessionURL}&token=${TOKEN}`);
      } else if (way === "form") {
        await page.goto(sessionURL);
        await page.getByLabel("Access token").fill(TOKEN);
        await page.getByRole("button", { name: "Continue" }).click();
      } else {
        await page
          .context()
          .addCookies([{ name: "pi_token", value: TOKEN, url: server.baseURL }]);
        await page.goto(sessionURL);
      }
      await expect(page.locator("#messages")).toContainText("Behind the token");
      expect(page.url()).toBe(sessionURL);

      // The reply shows up through the event stream.
      await sendMessage(page, "hello signed in");
      await expect(page.locator("#messages")).toContainText("Stub reply: hello signed in");

      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.evaluate(() =>
          (window as unknown as { downloadSessionJson: () => void }).downloadSessionJson(),
        ),
      ]);
      expect(readFileSync(await download.path(), "utf8")).toContain("Behind the token");

      await page.goto(neighbourURL);
      expect(neighbourCookies[0]).toContain("pi_token=");
      expect(neighbourCookies.join()).not.toContain(TOKEN);

      await page.goto(sessionURL);
      await expect(page.locator("#messages")).toContainText("Behind the token");
    });
  }

  for (const javaScriptEnabled of [true, false]) {
    test(`a wrong token is refused, then the right one opens the page, ${javaScriptEnabled ? "with" : "without"} JavaScript`, async ({
      browser,
    }) => {
      const context = await browser.newContext({ javaScriptEnabled, locale: "de-DE" });
      const page = await context.newPage();
      const problems: string[] = [];
      page.on("console", (message) => {
        if (/Content.Security.Policy/i.test(message.text())) problems.push(message.text());
      });
      const sessionURL = `${server.baseURL}/session?id=${SESSION}`;
      await page.goto(sessionURL);
      await page.locator("#token").fill("wrong");
      await page.locator("button").click();
      await expect(page.getByRole("alert")).toBeVisible();
      if (!javaScriptEnabled) await expect(page.getByLabel("Access token")).toBeVisible();
      else await expect(page.locator("html")).toHaveAttribute("lang", "de");
      expect(page.url()).toBe(`${sessionURL}&error=1`);
      await page.locator("#token").fill(TOKEN);
      const [response] = await Promise.all([
        page.waitForResponse((r) => r.request().isNavigationRequest() && r.status() === 200),
        page.locator("button").click(),
      ]);
      expect(response.url()).toBe(sessionURL);
      expect(await response.text()).toContain('id="spa-root"');
      expect(problems).toEqual([]);
      await context.close();
    });
  }

  test("lasts through a restart, and ends when the token changes", async ({ page, browser }) => {
    const otherBrowser = await browser.newContext();
    const otherPage = await otherBrowser.newPage();
    const restart = async (token: string) => {
      await stopServerAndWait(server);
      server = await launchServer(server.agentDir, Number(new URL(server.baseURL).port), { token });
    };
    const url = `${server.baseURL}/session?id=${SESSION}`;
    await signIn(page, server, TOKEN);
    await signIn(otherPage, server, TOKEN);

    await restart(TOKEN);
    for (const signedIn of [page, otherPage]) {
      await signedIn.goto(url);
      await expect(signedIn.locator("#messages")).toContainText("Behind the token");
    }

    await restart("e2e-another-token");
    for (const signedOut of [page, otherPage]) {
      await signedOut.goto(url);
      await expect(signedOut.getByLabel("Access token")).toBeVisible();
    }
    await otherBrowser.close();
  });
});
