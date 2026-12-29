import { request } from "node:http";
import { removeServer, startQuietServer } from "../lib/machines";
import { launchServer, stopServerAndWait } from "../lib/server";
import { expect, test } from "../lib/test";

// Tailscale keeps publishing the address of an earlier start with a token.
test("without a token, a published address leads nowhere", async ({ page }, testInfo) => {
  const server = await startQuietServer(`agent-no-token-${testInfo.workerIndex}`);
  await stopServerAndWait(server);
  const port = new URL(server.baseURL).port;
  const hostPort = `mini.tailnet.ts.net:${port}`;
  const again = await launchServer(server.agentDir, Number(port), {
    env: {
      STUB_TAILSCALE_SERVE: JSON.stringify({
        TCP: { [port]: { HTTPS: true } },
        Web: { [hostPort]: { Handlers: { "/": { Proxy: `http://127.0.0.1:${port}` } } } },
      }),
    },
  });

  const status = (headers: Record<string, string>) =>
    new Promise<number | undefined>((resolve, reject) => {
      request(`${again.baseURL}/api/sessions`, { headers }, (response) => {
        response.resume();
        resolve(response.statusCode);
      })
        .on("error", reject)
        .end();
    });
  expect(await status({ Host: `localhost:${port}` })).toBe(200);
  expect(await status({ Host: `localhost:${port}`, "X-Forwarded-For": "100.64.0.9" })).toBe(403);
  expect(await status({ Host: hostPort, "X-Forwarded-For": "100.64.0.9" })).toBe(403);

  await page.goto(again.baseURL);
  await expect(page.locator("#app")).not.toBeEmpty();
  await removeServer(again);
});
