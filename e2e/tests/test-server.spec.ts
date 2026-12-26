import { createServer } from "node:http";
import { removeServer, startQuietServer } from "../lib/machines";
import { launchServer, stopServerAndWait } from "../lib/server";
import { expect, test } from "../lib/test";

// Specs stop a server and bring it back on its port. Should anything else have
// taken the port meanwhile, they must fail and not test the stranger.
test("a server is never confused with another one on its port", async ({}, testInfo) => {
  test.skip(testInfo.project.name !== "Desktop Chrome", "no browser involved");
  const server = await startQuietServer(`agent-port-${testInfo.workerIndex}`);
  const port = Number(new URL(server.baseURL).port);
  await stopServerAndWait(server);

  let requests = 0;
  const stranger = createServer((_, response) => {
    requests++;
    response.end("stranger");
  });
  await new Promise<void>((resolve) => stranger.listen(port, "127.0.0.1", resolve));
  await expect(launchServer(server.agentDir, port)).rejects.toThrow(/address already in use/);
  expect(requests).toBe(0);
  await new Promise((resolve) => stranger.close(resolve));

  const again = await launchServer(server.agentDir, port);
  expect(await (await fetch(again.baseURL)).text()).not.toBe("stranger");
  await removeServer(again);
});
