import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { releaseRun } from "../lib/chat";
import { test, expect, collapseScratchpad } from "../lib/test";
import {
  addRemote,
  api,
  HUB_TOKEN,
  REMOTE_ID,
  REMOTE_TOKEN,
  removeServer,
  seedSession,
  sendMessage,
  sessionFiles,
  signIn,
  startTwoMachines,
  type TwoMachines,
} from "../lib/machines";
import { realWorkingDir } from "../lib/sessions";

// A headless remote serves no web pages of its own; the hub still uses all of it.

// Unique, because releaseRun() finds a held run by its session id alone.
const SESSION = `on-headless-${randomUUID()}.jsonl`;

test.describe("a headless remote", () => {
  let machines: TwoMachines;

  test.describe.configure({ timeout: 90_000 });

  test.beforeEach(async ({ page }, testInfo) => {
    const cwd = realWorkingDir();
    machines = await startTwoMachines(
      `headless-${testInfo.workerIndex}`,
      { remote: (dir) => seedSession(dir, SESSION, cwd, "Written on the headless remote") },
      { remote: { PI_WEB_HEADLESS: "1" } },
    );
    await addRemote(machines);
    await signIn(page, machines.hub);
    await collapseScratchpad(page);
  });

  test.afterEach(async () => {
    await removeServer(machines?.hub);
    await removeServer(machines?.remote);
  });

  test("is used fully through the hub", async ({ page }) => {
    const remoteUrl = (path: string) => `${machines.hub.baseURL}/m/${REMOTE_ID}${path}`;

    await page.goto(remoteUrl(`/session?id=${SESSION}`));
    await expect(page.locator("#messages")).toContainText("Written on the headless remote");
    await sendMessage(page, "hello headless [[textend:held]]");
    await expect(page.locator("#pi-chat-status")).toHaveText("running");
    releaseRun(SESSION);
    // The preview comes over the event stream, before the reply is in the file.
    await expect(page.locator("#chat-preview-stream")).toContainText("Stub reply: hello headless");
    const remoteFiles = () => Object.values(sessionFiles(machines.remote)).join();
    expect(remoteFiles()).not.toContain("Stub reply");
    releaseRun(SESSION);
    await expect.poll(remoteFiles).toContain("Stub reply: hello headless");
    releaseRun(SESSION);
    await expect(page.locator("#chat-preview-stream")).toHaveCount(0, { timeout: 20_000 });
    await expect(page.locator("#messages")).toContainText("Stub reply: hello headless");

    await page.goto(remoteUrl("/settings?section=defaultModel"));
    await page
      .getByRole("combobox", { name: "Default model", exact: true })
      .selectOption({ label: "Opus" });
    const settingsFile = join(machines.remote.agentDir, "settings.json");
    await expect
      .poll(() => existsSync(settingsFile) && JSON.parse(readFileSync(settingsFile, "utf8")))
      .toEqual({ defaultProvider: "anthropic", defaultModel: "claude-opus-4-7" });
    expect(existsSync(join(machines.hub.agentDir, "settings.json"))).toBe(false);
  });

  test("serves no page and no login form on its own URL", async ({ page }) => {
    const { remote, hub } = machines;
    for (const path of ["/", `/session?id=${SESSION}`, "/settings", "/schedules", "/no-such-page"]) {
      for (const token of ["", REMOTE_TOKEN]) {
        const response = await fetch(remote.baseURL + path, {
          redirect: "manual",
          headers: { Accept: "text/html", ...(token && { Authorization: `Bearer ${token}` }) },
        });
        const which = `${path} ${token ? "with" : "without"} the token`;
        expect(response.status, which).toBeGreaterThanOrEqual(400);
        expect(response.headers.get("content-type") ?? "", which).not.toContain("text/html");
        expect(await response.text(), which).not.toMatch(/<(html|form|script)/i);
      }
    }
    await page.goto(remote.baseURL).catch(() => {}); // some browsers reject an error without a body
    await expect(page.locator("form, input, button, script")).toHaveCount(0);

    // The API stays, and still needs the token.
    expect((await api(remote, "", "/api/sessions")).status).toBe(401);
    expect((await api(remote, REMOTE_TOKEN, "/api/sessions")).status).toBe(200);
    const headless = async (server: typeof hub, token: string) =>
      (await (await api(server, token, "/api/machine-info")).json()).headless;
    expect(await headless(remote, REMOTE_TOKEN)).toBe(true);
    expect(await headless(hub, HUB_TOKEN)).toBe(false);
  });
});
