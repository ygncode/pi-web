import { api, removeServer, sendMessage, startQuietServer } from "../lib/machines";
import type { StartedServer } from "../lib/server";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";
import { collapseScratchpad, expect, test } from "../lib/test";

// The model chosen for session titles writes them. pi accepts a prompt before the
// model answers, so pi-web once took the title before there was one.

let server: StartedServer;

test.beforeAll(async ({}, testInfo) => {
  server = await startQuietServer(`agent-title-model-${testInfo.workerIndex}`);
});

test.afterAll(async () => removeServer(server));

for (const { name, model, message, title } of [
  { name: "the chosen model", model: "anthropic/claude-opus-4-7", message: "fix the login [[title:Repair Sign In]]", title: "Repair Sign In" },
  { name: "a model from an extension", model: "ext/model", message: "fix the login [[title:Repair Sign In]]", title: "Repair Sign In" },
  { name: "a model that has to think", model: "ext/must-think", message: "fix the login [[title:Repair Sign In]]", title: "Repair Sign In" },
  // Without the marker the stub answers with a sentence, which is no title.
  { name: "the simple title when the model writes nonsense,", model: "anthropic/claude-opus-4-7", message: "fix the login", title: "Fix Login" },
]) {
  test(`${name} names the session`, async ({ page }, testInfo) => {
    const saved = await api(server, "", "/api/settings", {
      body: { settings: { "pi-web:v1:auto-title:enabled": "true", "pi-web:v1:auto-title:model": model } },
    });
    expect(saved.ok).toBe(true);
    const id = writeIdleSession(
      server.sessionsDir,
      uniqueSessionName(testInfo, "title-model"),
      buildSession({ cwd: realWorkingDir() }).entries,
    );
    await collapseScratchpad(page);
    await page.goto(`${server.baseURL}/session?id=${encodeURIComponent(id)}`);
    await sendMessage(page, message);
    await expect(page.locator("#session-header-title")).toHaveText(title);
    await page.reload();
    await expect(page.locator("#session-header-title")).toHaveText(title);
  });
}
