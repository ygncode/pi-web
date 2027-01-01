import type { Page } from "@playwright/test";
import { launchServer, stopServerAndWait, type StartedServer } from "../lib/server";
import {
  collapseScratchpad,
  expect,
  isMobileLayout,
  testWithOwnServer as test,
} from "../lib/test";
import { buildSession, realWorkingDir, writeIdleSession } from "../lib/sessions";

async function post(server: StartedServer, path: string, body: unknown) {
  const answer = await fetch(`${server.baseURL}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  expect(answer.ok, `${path}: ${answer.status}`).toBe(true);
  return answer.json();
}

async function swarmOf(server: StartedServer, id: string) {
  const answer = await fetch(`${server.baseURL}/api/swarm?id=${encodeURIComponent(id)}`);
  return answer.ok ? (await answer.json()).sessions : [];
}

/** A program that the session's pi runs asks for a new session, as pi-web-ctl does. */
async function startFrom(server: StartedServer, parent: string, name: string, cwd: string) {
  const before = (await swarmOf(server, parent)).map(({ id }) => id);
  const body = JSON.stringify({ path: cwd });
  await post(server, `/api/bash?id=${encodeURIComponent(parent)}`, {
    id: `swarm-${name}`,
    command: `curl -s -H 'Content-Type: application/json' -d '${body}' ${server.baseURL}/api/new-session`,
  });
  let started;
  await expect
    .poll(async () => {
      started = (await swarmOf(server, parent)).find(
        ({ id, startedBy }) => startedBy === parent && !before.includes(id),
      );
      return started;
    })
    .toBeTruthy();
  await post(server, `/api/rename-session?id=${encodeURIComponent(started.id)}`, { name });
  return started.id as string;
}

/** The rows of the Projects tab as [name, level]. */
const rows = (page: Page) =>
  page.locator(".sidebar-project-sessions .sidebar-row-with-menu").evaluateAll((all) =>
    all.map((row) => [
      row.querySelector(".sidebar-project-session-title")?.textContent,
      (row as HTMLElement).style.getPropertyValue("--swarm-level"),
    ]),
  );

test("what a session starts is below it, also after a restart", async ({
  page,
  ownServer,
}, testInfo) => {
  const cwd = realWorkingDir();
  const lead = writeIdleSession(ownServer.sessionsDir, "lead.jsonl", buildSession({ cwd }).entries);
  await post(ownServer, `/api/rename-session?id=${lead}`, { name: "Release 2.0" });
  const filter = await startFrom(ownServer, lead, "Length filter", cwd);
  await startFrom(ownServer, filter, "Filter tests", cwd);
  await startFrom(ownServer, lead, "Release notes", cwd);

  await collapseScratchpad(page);
  const openTree = async () => {
    await page.goto(`/session?id=${lead}`);
    await expect(page.locator("#pi-chat-composer")).toBeVisible();
    if (await isMobileLayout(page)) await page.locator("#tree-toggle").click();
    await page.getByRole("tab", { name: "Projects" }).click();
  };
  await openTree();
  await expect.poll(() => rows(page)).toEqual([["Release 2.0", ""]]);
  await page.getByRole("button", { name: "3 done" }).click();
  const tree = [
    ["Release 2.0", ""],
    ["Release notes", "1"],
    ["Length filter", "1"],
    ["Filter tests", "2"],
  ];
  const sorted = (all: unknown[]) => [...all].sort();
  await expect.poll(async () => sorted(await rows(page))).toEqual(sorted(tree));

  // One that works is shown without opening anything.
  await page.getByRole("button", { name: "3 done" }).click();
  await post(ownServer, `/api/bash?id=${encodeURIComponent(filter)}`, { id: "busy", command: "sleep 20" });
  await expect.poll(() => rows(page)).toEqual(tree.filter(([name]) => name !== "Release notes" && name !== "Filter tests"));
  await expect(page.getByRole("button", { name: "2 done" })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("swarm-tree.png") });
  await post(ownServer, `/api/bash/stop?id=${encodeURIComponent(filter)}`, {});

  const port = Number(new URL(ownServer.baseURL).port);
  await stopServerAndWait(ownServer);
  const again = await launchServer(ownServer.agentDir, port);
  ownServer.child = again.child;
  await openTree();
  // The one that was stopped can count as not seen yet.
  await page.getByRole("button", { name: /^\d done$/ }).click();
  await expect.poll(async () => sorted(await rows(page))).toEqual(sorted(tree));
});
