import { appendFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import type { Page, TestInfo } from "@playwright/test";
import { test, expect, collapseScratchpad, isMobileLayout } from "../lib/test";
import {
  assistantTextEntry,
  buildSession,
  realWorkingDir,
  uniqueSessionName,
  writeSession,
} from "../lib/sessions";
import { startServer, stopServer, type StartedServer } from "../lib/server";

// Sessions started, renamed or deleted outside the page (terminal, tmux, another
// tab) must show in every session list without a reload.

function namedEntries(cwd: string, prompt: string) {
  const { entries } = buildSession({ cwd });
  (entries[3] as { message: { content: { text: string }[] } }).message.content[0].text = prompt;
  return entries;
}

const jsonl = (entries: unknown[]) => entries.map((e) => JSON.stringify(e)).join("\n") + "\n";

async function openDesktop(page: Page, id: string, baseURL = "") {
  await collapseScratchpad(page);
  await page.goto(`${baseURL}/session?id=${encodeURIComponent(id)}`);
  await expect(page.locator("#messages")).toBeVisible();
  test.skip(await isMobileLayout(page), "desktop sidebar; same components in the mobile drawer");
}

test("a session started outside the browser appears in every list", async ({ page }, testInfo) => {
  // A private server: on the shared one, other specs' changes would show up in
  // the fetch count below.
  const server = await startServer(`agent-index-${testInfo.workerIndex}`);
  try {
    await followOutsideSession(page, testInfo, server);
  } finally {
    stopServer(server.child.pid!);
    rmSync(server.agentDir, { recursive: true, force: true });
  }
});

async function followOutsideSession(
  page: Page,
  testInfo: TestInfo,
  { baseURL, sessionsDir }: StartedServer,
) {
  const settings = await page.request.post(`${baseURL}/api/settings`, {
    data: {
      settings: {
        "pi-web:v1:auto-title:enabled": "false",
        // Its bedtime overlay covers the page at night.
        "pi-web:v1:cat:enabled": "false",
      },
    },
  });
  expect(settings.ok()).toBeTruthy();
  const cwd = realWorkingDir();
  const openId = writeSession(
    sessionsDir,
    uniqueSessionName(testInfo, "open"),
    namedEntries(cwd, "Already open"),
  );
  await openDesktop(page, openId, baseURL);
  const sessionsTab = page.locator("#sidebar-sessions-panel");
  const projectsTab = page.locator("#sidebar-projects-panel");
  await expect(sessionsTab.getByRole("link", { name: /Already open/ })).toBeVisible();
  await page.getByRole("tab", { name: "Projects" }).click();
  await expect(projectsTab.getByRole("link", { name: /Already open/ })).toBeVisible();

  const listFetches: string[] = [];
  page.on("request", (request) => {
    if (/\/api\/(sessions|session-index|projects|archive)\b/.test(request.url())) {
      listFetches.push(request.url());
    }
  });

  const newId = uniqueSessionName(testInfo, "outside");
  // Like a terminal pi in this project: its own folder, created with the file.
  const dir = join(sessionsDir, `--e2e-${basename(cwd)}--`);
  const file = join(dir, newId);
  mkdirSync(dir);
  writeFileSync(file, jsonl(namedEntries(cwd, "Started outside")));

  await expect(projectsTab.getByRole("link", { name: /Started outside/ })).toBeVisible();
  await page.getByRole("tab", { name: "Sessions" }).click();
  await expect(sessionsTab.getByRole("link", { name: /Started outside/ })).toBeVisible();
  await page.evaluate(() =>
    (window as unknown as { __piOpenSessionPalette: () => void }).__piOpenSessionPalette(),
  );
  await expect(page.locator(".palette-result", { hasText: "Started outside" })).toBeVisible();
  await page.keyboard.press("Escape");

  for (let i = 0; i < 40; i++) {
    appendFileSync(file, JSON.stringify(assistantTextEntry("x", `step ${i}`)) + "\n");
    await page.waitForTimeout(50);
  }
  const rename = await page.request.post(`${baseURL}/api/rename-session?id=${encodeURIComponent(newId)}`, {
    data: { name: "Renamed elsewhere" },
  });
  expect(rename.ok()).toBeTruthy();
  await expect(sessionsTab.getByRole("link", { name: /Renamed elsewhere/ })).toBeVisible();

  rmSync(file);
  await expect(sessionsTab.getByRole("link", { name: /Renamed elsewhere/ })).toHaveCount(0);
  await expect(sessionsTab.getByRole("link", { name: /Already open/ })).toBeVisible();
  expect(listFetches).toEqual([]);
}

test("a project first used outside the browser appears in the Projects tab", async ({
  page,
  sessionsDir,
}, testInfo) => {
  const openId = writeSession(
    sessionsDir,
    uniqueSessionName(testInfo, "open"),
    namedEntries(realWorkingDir(), "Already open"),
  );
  await openDesktop(page, openId);
  await page.getByRole("tab", { name: "Projects" }).click();
  await expect(page.locator(".sidebar-project-group--current")).toBeVisible();

  const cwd = realWorkingDir();
  const dir = join(sessionsDir, `--e2e-${basename(cwd)}--`);
  mkdirSync(dir);
  writeFileSync(join(dir, uniqueSessionName(testInfo, "first")), jsonl(namedEntries(cwd, "First")));
  const heading = page.locator(".sidebar-project-heading", { hasText: basename(cwd) });
  await expect(heading).toHaveCount(1);
});
