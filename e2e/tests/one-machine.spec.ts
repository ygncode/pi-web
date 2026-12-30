import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { test, expect, collapseScratchpad } from "../lib/test";
import {
  api,
  removeServer,
  seedSession,
  sendMessage,
  startQuietServer,
  switcher,
} from "../lib/machines";
import { realWorkingDir } from "../lib/sessions";
import type { StartedServer } from "../lib/server";

// With no machine added, pi-web is what it was before machines existed: no
// switcher, no /m/ URL, nothing about machines outside Settings. The same holds for a
// computer that was never connected to the piremotecontrol website.

const LATEST = "one-latest.jsonl";
const OTHER = "one-other.jsonl";

function watchMachineRequests(page: Page): string[] {
  const requests: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith("/m/") || pathname === "/api/machines/events") requests.push(pathname);
  });
  page.on("websocket", (socket) => requests.push(socket.url()));
  return requests;
}

test.describe("one machine", () => {
  let server: StartedServer;

  test.beforeAll(async ({}, testInfo) => {
    const cwd = realWorkingDir();
    server = await startQuietServer(`agent-one-${testInfo.workerIndex}`, {
      prepare: (dir) => {
        seedSession(dir, OTHER, cwd, "Other session");
        seedSession(dir, LATEST, cwd, "Latest session");
      },
    });
  });

  test.afterAll(() => removeServer(server));

  test("chat, pages and links stay on plain URLs, with no switcher", async ({ page }) => {
    const machineRequests = watchMachineRequests(page);
    await collapseScratchpad(page);

    await page.goto(`${server.baseURL}/`);
    await expect(page).toHaveURL(new RegExp(`^${server.baseURL}/session\\?id=one-`));
    await page.goto(`${server.baseURL}/session?id=${LATEST}`);
    await sendMessage(page, "hello from one machine");
    await expect(page.locator("#messages")).toContainText("Stub reply: hello from one machine", {
      timeout: 20_000,
    });

    expect(await page.evaluate(() => EventSource.toString())).toContain("[native code]");
    expect(existsSync(join(server.agentDir, "pi-web", "remote.json"))).toBe(false);

    const header = page.locator(".session-header-left");
    await expect(header.locator("button:visible, a:visible")).toHaveCount(2);
    await expect(switcher(page)).toHaveCount(0);
    await expect(page.locator(".sidebar-machine-heading")).toHaveCount(0);

    await page.goto(`${server.baseURL}/schedules`);
    await expect(page).toHaveURL(`${server.baseURL}/schedules`);
    await page.goto(`${server.baseURL}/settings`);
    await expect(page.locator('[data-settings-nav="appearance"]')).toBeVisible();
    await expect(switcher(page)).toHaveCount(0);
    expect(machineRequests).toEqual([]);
  });

  test("first run shows the onboarding without a switcher", async ({ page }, testInfo) => {
    const empty = await startQuietServer(`agent-one-empty-${testInfo.workerIndex}`);
    try {
      await page.goto(`${empty.baseURL}/`);
      await expect(page.locator("[data-session-onboarding]")).toBeVisible();
      await expect(switcher(page)).toHaveCount(0);
      // There is no session menu yet, so Schedules is reached through Settings.
      await page.locator(".session-header-bar [data-settings-link]").click();
      await page.locator('[data-settings-nav="schedules"]').click();
      await expect(page.getByText("No schedules yet")).toBeVisible();
    } finally {
      await removeServer(empty);
    }
  });

  test("an unknown machine serves no data", async () => {
    const response = await api(server, "", "/m/pirc/api/sessions");
    expect(response.ok).toBe(false);
  });
});
