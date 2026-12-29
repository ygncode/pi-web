import { chmodSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { removeServer, seedSession, sendMessage, startQuietServer } from "../lib/machines";
import { STUB_PI_DIR } from "../lib/server";
import { TMP_DIR } from "../lib/paths";
import { realWorkingDir } from "../lib/sessions";
import { collapseScratchpad, expect, test } from "../lib/test";

const SESSION = "pi-errors.jsonl";
const MADE_UP_KEY = "sk-made-up-0123456789";

// Starts, and refuses everything else in the words of an extension.
const FAILING_PI = `#!/bin/sh
echo "extension: bad key ${MADE_UP_KEY}" >&2
while IFS= read -r line; do
  id=$(printf '%s' "$line" | sed -n 's/.*"id":"\\([^"]*\\)".*/\\1/p')
  type=$(printf '%s' "$line" | sed -n 's/.*"type":"\\([^"]*\\)".*/\\1/p')
  case "$type" in
    switch_session | get_state) answer='"success":true,"data":{"model":{"id":"m","provider":"p"}}' ;;
    *) answer='"success":false,"error":"extension: bad key ${MADE_UP_KEY}"' ;;
  esac
  printf '{"type":"response","id":"%s","command":"%s",%s}\\n' "$id" "$type" "$answer"
done
`;

test("an extension's error is shown in the browser, and not in the log", async ({
  page,
}, testInfo) => {
  const dir = join(TMP_DIR, `failing-pi-${testInfo.workerIndex}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "pi"), FAILING_PI);
  chmodSync(join(dir, "pi"), 0o755);
  const server = await startQuietServer(`agent-pi-errors-${testInfo.workerIndex}`, {
    env: { PATH: `${dir}:${STUB_PI_DIR}:${process.env.PATH ?? ""}` },
    prepare: (sessions) => void seedSession(sessions, SESSION, realWorkingDir(), "Failing pi"),
  });
  let log = "";
  server.child.stdout?.on("data", (data) => (log += data));
  server.child.stderr?.on("data", (data) => (log += data));
  try {
    await collapseScratchpad(page);
    await page.goto(`${server.baseURL}/session?id=${SESSION}`);
    await sendMessage(page, "hello");
    await expect(page.getByRole("alert").filter({ hasText: "did not take" })).toContainText(MADE_UP_KEY);
    await expect.poll(() => log).toContain("chat send failed");
    expect(log).toContain("pi refused prompt; to see pi's own message, open the session");

    // From the page: pi-web refuses this read when it cannot tell that its own page asks.
    const models = await page.evaluate(async () => {
      const response = await fetch("/api/models");
      return { status: response.status, body: await response.json() };
    });
    expect(models.status).toBe(500);
    expect(models.body.error).toContain(MADE_UP_KEY);

    await page.request.post(`${server.baseURL}/api/compact?id=${SESSION}`, { data: {} });
    await expect.poll(() => log).toContain("compact failed");
    await page.request.post(`${server.baseURL}/api/bash?id=${SESSION}`, { data: { command: "ls" } });
    await expect.poll(() => log).toContain("command failed to run");
    expect(log).not.toContain(MADE_UP_KEY);
  } finally {
    await removeServer(server);
    rmSync(dir, { recursive: true, force: true });
  }
});
