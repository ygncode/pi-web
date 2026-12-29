import { createServer, request, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { removeServer, seedSession, signIn, startQuietServer } from "../lib/machines";
import type { StartedServer } from "../lib/server";
import { realWorkingDir } from "../lib/sessions";
import { expect, test } from "../lib/test";

const SESSION = "foreign-website.jsonl";
const TOKEN = "e2e-dummy-token";

function start(name: string, options: { token?: string; args?: string[] }) {
  return startQuietServer(name, {
    ...options,
    prepare: (dir) => void seedSession(dir, SESSION, realWorkingDir(), "Private session"),
  });
}

async function listen(server: Server): Promise<string> {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return String((server.address() as AddressInfo).port);
}

/** What a page finds out about pi-web, and what it can make it do. */
function tryEverything(page: Page, target: string, marker: string) {
  return page.evaluate(
    async ({ target, session, marker }) => {
      const read = (path: string) =>
        fetch(target + path, { credentials: "include" }).then(
          (response) => response.status,
          () => "blocked",
        );
      const run = await fetch(`${target}/api/bash?id=${session}`, {
        method: "POST",
        credentials: "include",
        // Without a type, so that a browser sends it to other websites unasked.
        body: new Blob([JSON.stringify({ command: `touch '${marker}'` })]),
      }).then(
        (response) => response.status,
        () => "blocked",
      );
      const events = await new Promise((resolve) => {
        const source = new EventSource(`${target}/events?id=__all__`, { withCredentials: true });
        const end = (result: string) => {
          source.close();
          resolve(result);
        };
        source.onopen = () => end("open");
        source.onerror = () => end("refused");
      });
      return { sessions: await read("/api/sessions"), run, events };
    },
    { target, session: SESSION, marker },
  );
}

for (const token of ["", TOKEN]) {
  test(`another website reaches nothing ${token ? "with" : "without"} a token`, async ({
    page,
  }, testInfo) => {
    let server: StartedServer | undefined;
    const website = createServer((_, response) => {
      response.setHeader("Content-Type", "text/html");
      response.end("<h1>Another website</h1>");
    });
    try {
      server = await start(`agent-foreign-${testInfo.workerIndex}`, { token });
      const marker = join(server.agentDir, "ran");
      // The cookie of a hostname goes to every port of it.
      if (token) await signIn(page, server, token);
      await page.goto(`http://127.0.0.1:${await listen(website)}/`);
      const result = await tryEverything(page, server.baseURL, marker);
      expect(result).toEqual({ sessions: "blocked", run: "blocked", events: "refused" });

      // The same from pi-web's own page works, so the attempt itself is a valid one.
      await page.goto(`${server.baseURL}/settings`);
      expect(await tryEverything(page, "", marker)).toEqual({
        sessions: 200,
        run: 202,
        events: "open",
      });
      await expect.poll(() => existsSync(marker)).toBe(true);
    } finally {
      website.closeAllConnections();
      website.close();
      await removeServer(server);
    }
  });
}

test("with --insecure, a website's name that was pointed here reaches nothing", async ({
  browser,
}, testInfo) => {
  let server: StartedServer | undefined;
  let pointsToPiWeb = false;
  // Stands in for DNS: the browser asks this proxy for every name.
  const names = createServer((incoming, response) => {
    if (!pointsToPiWeb) {
      response.setHeader("Content-Type", "text/html");
      response.end("<h1>Another website</h1>");
      return;
    }
    const { pathname, search } = new URL(incoming.url!);
    incoming.pipe(
      request(
        server!.baseURL + pathname + search,
        { method: incoming.method, headers: incoming.headers },
        (answer) => {
          response.writeHead(answer.statusCode!, answer.headers);
          answer.pipe(response);
        },
      ),
    );
  });
  const context = await browser.newContext({
    proxy: { server: `http://127.0.0.1:${await listen(names)}` },
  });
  try {
    server = await start(`agent-rebound-${testInfo.workerIndex}`, { args: ["-insecure"] });
    const marker = join(server.agentDir, "ran");
    const page = await context.newPage();
    await page.goto("http://website.example/");
    pointsToPiWeb = true;
    expect(await tryEverything(page, "", marker)).toEqual({
      sessions: 403,
      run: 403,
      events: "refused",
    });
    expect(existsSync(marker)).toBe(false);

    // Whoever really uses such a name learns what to do.
    await page.goto("http://website.example/");
    await expect(page.getByRole("heading")).toHaveText("pi-web does not know this address");
    await expect(page.locator("body")).toContainText("website.example");
    await expect(page.locator("body")).toContainText("IP address");
    await expect(page.locator("body")).toContainText("PI_WEB_TOKEN");
  } finally {
    await context.close();
    names.closeAllConnections();
    names.close();
    await removeServer(server);
  }
});
