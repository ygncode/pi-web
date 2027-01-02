import { appendFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { releaseRun } from "../lib/chat";
import { sendMessage } from "../lib/machines";
import { launchServer, stopServerAndWait, type StartedServer } from "../lib/server";
import {
  collapseScratchpad,
  expect,
  isMobileLayout,
  openSessionOutline,
  testWithOwnServer as test,
} from "../lib/test";
import { buildSession, realWorkingDir, writeIdleSession } from "../lib/sessions";

// See "Back and forward in WebKit" in docs/dev/e2e-testing.md.
test.use({ serviceWorkers: "block" });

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

/** A program that one session's pi runs writes to another session, as pi-web-ctl does. */
async function startFromPi(server: StartedServer, from: string, to: string, text: number | string) {
  const message = typeof text === "number" ? `Round ${text}` : text;
  const body = JSON.stringify({
    id: `write-${text}`,
    command: `curl -s -F 'message=${message}' '${server.baseURL}/api/chat?id=${to}'`,
  });
  // 409 while the command of the round before is not over yet.
  await expect
    .poll(async () => {
      const answer = await fetch(`${server.baseURL}/api/bash?id=${encodeURIComponent(from)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
      });
      return answer.status;
    })
    .toBe(202);
}

/** What this computer needs to start one more session of a swarm. 0 is no check. */
async function setLimits(server: StartedServer, limits: Record<string, number>) {
  const answer = await fetch(`${server.baseURL}/api/swarm-rules`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: server.baseURL },
    body: JSON.stringify({ limits: { running: 0, memoryGB: 0, diskGB: 0, load: 0, ...limits } }),
  });
  expect(answer.ok).toBe(true);
}

// The computer that runs the tests is often busy.
test.beforeEach(async ({ ownServer }) => {
  await setLimits(ownServer, {});
  // It would cover the pictures in the first days of January.
  await post(ownServer, "/api/settings", { settings: { "pi-web:v1:greetings:enabled": "false" } });
});

function fileOf({ sessionsDir }: StartedServer, id: string) {
  const folder = readdirSync(sessionsDir).find((name) => readdirSync(join(sessionsDir, name)).includes(id));
  return join(sessionsDir, folder!, id);
}

const entriesOf = (server: StartedServer, id: string) =>
  readFileSync(fileOf(server, id), "utf8").trim().split("\n").map((line) => JSON.parse(line));

/** As the question tool of the session's pi does. */
function askIn(server: StartedServer, id: string, question: unknown) {
  const message = {
    role: "assistant",
    content: [{ type: "toolCall", id: "c1", name: "pi_web_ask_user_question", arguments: { questions: [question] } }],
  };
  const parentId = entriesOf(server, id).at(-1).id;
  const entry = { type: "message", id: `q-${id}`, parentId, timestamp: new Date().toISOString(), message };
  appendFileSync(fileOf(server, id), `${JSON.stringify(entry)}\n`);
}

const isRunning = async (server: StartedServer, id: string) => {
  const answer = await fetch(`${server.baseURL}/api/worker-status?id=${encodeURIComponent(id)}`);
  return (await answer.json()).state === "running";
};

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
  await page.getByRole("button", { name: "3 idle" }).click();
  const tree = [
    ["Release 2.0", ""],
    ["Release notes", "1"],
    ["Length filter", "1"],
    ["Filter tests", "2"],
  ];
  const sorted = (all: unknown[]) => [...all].sort();
  await expect.poll(async () => sorted(await rows(page))).toEqual(sorted(tree));

  // One that works is shown without opening anything.
  await page.getByRole("button", { name: "3 idle" }).click();
  await post(ownServer, `/api/bash?id=${encodeURIComponent(filter)}`, { id: "busy", command: "sleep 20" });
  await expect.poll(() => rows(page)).toEqual(tree.filter(([name]) => name !== "Release notes" && name !== "Filter tests"));
  await expect(page.getByRole("button", { name: "2 idle" })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("swarm-tree.png") });
  await post(ownServer, `/api/bash/stop?id=${encodeURIComponent(filter)}`, {});

  const port = Number(new URL(ownServer.baseURL).port);
  await stopServerAndWait(ownServer);
  const again = await launchServer(ownServer.agentDir, port);
  ownServer.child = again.child;
  await openTree();
  // Right after the restart any of them can count as just finished, and is then shown.
  const fold = page.getByRole("button", { name: /^\d idle$/, expanded: false });
  await expect
    .poll(async () => {
      if (await fold.isVisible()) await fold.click();
      return sorted(await rows(page));
    })
    .toEqual(sorted(tree));
});

test("a question of a session below is answered in the chat of the lead", async ({
  page,
  ownServer,
}, testInfo) => {
  const cwd = realWorkingDir();
  const lead = writeIdleSession(ownServer.sessionsDir, "lead.jsonl", buildSession({ cwd }).entries);
  await post(ownServer, `/api/rename-session?id=${lead}`, { name: "Release 2.0" });
  const login = await startFrom(ownServer, lead, "Login review", cwd);
  const notes = await startFrom(ownServer, lead, "Release notes", cwd);
  const entries = (id: string) => entriesOf(ownServer, id);
  // As a pi does it: the question comes at the end of a run, and the page looks when one ends.
  const ask = async (id: string, question: unknown) => {
    const statusDir = join(ownServer.agentDir, "session-status");
    mkdirSync(statusDir, { recursive: true });
    writeFileSync(
      join(statusDir, id),
      JSON.stringify({ sessionId: id, state: "running", updatedAt: new Date().toISOString() }),
    );
    await expect.poll(() => isRunning(ownServer, id)).toBe(true);
    askIn(ownServer, id, question);
    rmSync(join(statusDir, id));
    await expect.poll(() => isRunning(ownServer, id)).toBe(false);
  };

  await collapseScratchpad(page);
  const firstLook = page.waitForResponse((response) => response.url().includes("/api/swarm?"));
  await page.goto(`/session?id=${lead}`);
  await expect(page.locator("#pi-chat-composer")).toBeVisible();
  await firstLook;
  await ask(login, {
    question: "Merge the login PR?",
    reason: "All 212 tests pass. Two files changed since you last looked.",
    recommended: "Merge",
    options: [{ label: "Merge" }, { label: "Wait" }],
  });
  await ask(notes, { question: "Publish the notes today?", options: [{ label: "Today" }, { label: "Tomorrow" }] });
  const cards = page.locator(".swarm-question");
  await expect(cards).toHaveCount(2);
  await page.getByRole("button", { name: /Merge the login PR|Publish the notes/ }).first().click();
  if (await page.getByRole("button", { name: "Today" }).isVisible()) {
    await page.getByRole("button", { name: /Merge the login PR/ }).click();
  }
  await page.screenshot({ path: testInfo.outputPath("swarm-questions.png") });
  await page.getByRole("button", { name: /^Merge/ }).click();
  await expect(cards).toHaveCount(1);
  await expect
    .poll(() => JSON.stringify(entries(login).filter((entry) => entry.message?.role === "user")))
    .toContain('Merge the login PR?');
  await expect(page).toHaveURL(new RegExp(`id=${lead}`));
  await expect(page.getByRole("button", { name: "Today" })).toBeVisible();
});

test("the lead gets the last answer of a session that it started", async ({ page, ownServer }) => {
  const cwd = realWorkingDir();
  const lead = writeIdleSession(ownServer.sessionsDir, "lead.jsonl", buildSession({ cwd }).entries);
  const filter = await startFrom(ownServer, lead, "Length filter", cwd);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${lead}`);
  await expect(page.locator("#pi-chat-composer")).toBeVisible();

  // As pi-web-ctl sends it: no page, so it is not the user's own message.
  const form = new FormData();
  form.set("message", "Build the filter");
  const sent = await fetch(`${ownServer.baseURL}/api/chat?id=${encodeURIComponent(filter)}`, { method: "POST", body: form });
  expect(sent.ok).toBe(true);

  const report = page.locator(".user-message.from-session").filter({ hasText: "pi-web reports" });
  await expect(report).toContainText("Length filter");
  await expect(report).toContainText("Build the filter"); // the stub's answer repeats it
  await expect(report).toHaveCount(1);
  // It started a run of the lead, which answered it.
  await expect(page.locator(".assistant-message").last()).toContainText("pi-web reports");
});

test("two sessions that wake each other stop until the user says go on", async ({
  page,
  ownServer,
}, testInfo) => {
  test.slow(); // 30 real runs of the lead
  const cwd = realWorkingDir();
  const lead = writeIdleSession(ownServer.sessionsDir, "lead.jsonl", buildSession({ cwd }).entries);
  await post(ownServer, `/api/rename-session?id=${lead}`, { name: "Release 2.0" });
  const filter = await startFrom(ownServer, lead, "Length filter", cwd);
  const swarm = async () =>
    (await fetch(`${ownServer.baseURL}/api/swarm?id=${encodeURIComponent(lead)}`)).json();
  const reportsIn = async () => {
    const all = await (await fetch(`${ownServer.baseURL}/api/session?id=${lead}`)).json();
    return all.entries.filter(
      ({ message }) => message?.role === "user" && JSON.stringify(message.content).includes("pi-web reports"),
    ).length;
  };
  await collapseScratchpad(page);
  await page.goto(`/session?id=${lead}`);
  await expect(page.locator("#pi-chat-composer")).toBeVisible();
  for (let round = 1; round <= 30; round++) {
    await startFromPi(ownServer, lead, filter, round);
    await expect.poll(reportsIn).toBe(round);
  }
  await startFromPi(ownServer, lead, filter, 31);
  await expect.poll(async () => (await swarm()).waitingReports).toBe(1);
  await expect(page.getByText("The reports of this swarm wait for you")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("swarm-limit.png") });
  await page.getByRole("button", { name: "Go on" }).click();
  await expect.poll(reportsIn).toBe(31);
  await expect(page.getByRole("button", { name: "Go on" })).toBeHidden();
});

test("a new swarm gets its rules with the first message, folded in the chat", async ({
  page,
  ownServer,
}, testInfo) => {
  const cwd = realWorkingDir();
  const before = writeIdleSession(ownServer.sessionsDir, "before.jsonl", buildSession({ cwd }).entries);
  await collapseScratchpad(page);
  await page.goto(`/session?id=${before}`);
  await expect(page.locator("#pi-chat-composer")).toBeVisible();
  if (await isMobileLayout(page)) await page.locator("#tree-toggle").click();
  await page.getByRole("tab", { name: "Projects" }).click();
  const project = page.locator(".sidebar-project-row").first();
  await project.hover();
  await project.getByRole("button", { name: "More actions" }).click();
  await page.getByRole("menuitem", { name: "New swarm" }).click();

  await expect(page.getByText("This session leads a swarm")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("swarm-new.png") });
  const session = page.url();
  await page.getByRole("link", { name: "Read or change them" }).click();
  const lead = page.getByRole("textbox", { name: "Rules for the lead" });
  await expect(lead).toHaveValue(/^You lead a swarm\./);
  await expect(page.locator("html")).not.toHaveAttribute("data-pi-nav"); // the change of page is over
  await page.screenshot({ path: testInfo.outputPath("swarm-settings.png") });
  await lead.fill("Be brief. You may have {max_sessions} sessions.");
  await page.getByRole("button", { name: "Save" }).first().click();
  await expect(page.getByRole("button", { name: "Save" }).first()).toBeDisabled();
  // This swarm keeps the rules it began with.
  await page.goto(session);
  await sendMessage(page, "Plan release 2.0");
  const message = page.locator(".user-message").last();
  await expect(message).toContainText("Plan release 2.0");
  const rules = message.locator("details.swarm-rules");
  await expect(rules.locator("p")).toBeHidden();
  await rules.locator("summary").click();
  await expect(rules.locator("p")).toContainText("You lead a swarm");
  await expect(rules.locator("p")).toContainText("may have 20 sessions");
  await page.screenshot({ path: testInfo.outputPath("swarm-rules.png") });
  // Neither the title nor the hint is about the rules.
  await expect(page.locator("#session-header-title")).not.toContainText("Swarm rules");
  await expect(page.getByText("This session leads a swarm")).toBeHidden();
});

test("a session waits for room, and starts when there is some", async ({
  page,
  ownServer,
}, testInfo) => {
  const cwd = realWorkingDir();
  const lead = writeIdleSession(ownServer.sessionsDir, "lead.jsonl", buildSession({ cwd }).entries);
  await post(ownServer, `/api/rename-session?id=${lead}`, { name: "Release 2.0" });
  const filter = await startFrom(ownServer, lead, "Length filter", cwd);
  const notes = await startFrom(ownServer, lead, "Release notes", cwd);
  const stateOf = async (id: string) =>
    (await swarmOf(ownServer, lead)).find((session) => session.id === id)?.state;
  await setLimits(ownServer, { memoryGB: 9999 });
  await startFromPi(ownServer, lead, filter, 1);
  await expect.poll(() => stateOf(filter)).toBe("held");
  await startFromPi(ownServer, lead, notes, 2);
  await expect.poll(() => stateOf(notes)).toBe("held");

  await collapseScratchpad(page);
  await page.goto(`/session?id=${lead}`);
  await expect(page.getByText(/GB of memory are free, and 9999 GB are needed/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Start anyway" })).toHaveCount(2);
  if (!(await isMobileLayout(page))) {
    await page.getByRole("tab", { name: "Projects" }).click();
    await expect(page.getByRole("img", { name: "Waits for room on this computer" })).toHaveCount(2);
  }
  await page.screenshot({ path: testInfo.outputPath("swarm-held.png") });
  await page.getByRole("button", { name: "Start anyway" }).first().click();
  const said = async (id: string) => {
    const all = await (await fetch(`${ownServer.baseURL}/api/session?id=${encodeURIComponent(id)}`)).json();
    return JSON.stringify(all.entries.filter(({ message }) => message?.role === "user"));
  };
  await expect.poll(() => said(filter)).toContain("Round 1");
  expect(await stateOf(notes)).toBe("held");

  await setLimits(ownServer, {});
  await expect.poll(() => said(notes), { timeout: 15_000 }).toContain("Round 2");
  await expect(page.getByRole("button", { name: "Start anyway" })).toHaveCount(0);
  await expect(page.locator(".swarm-cards")).toBeHidden(); // no gap above the message box
});

test("a pause waits for the end of the step, and the work goes on afterwards", async ({
  page,
  ownServer,
}, testInfo) => {
  const cwd = realWorkingDir();
  const lead = writeIdleSession(ownServer.sessionsDir, "lead.jsonl", buildSession({ cwd }).entries);
  await post(ownServer, `/api/rename-session?id=${lead}`, { name: "Release 2.0" });
  const filter = await startFrom(ownServer, lead, "Length filter", cwd);
  const entries = async () =>
    (await (await fetch(`${ownServer.baseURL}/api/session?id=${encodeURIComponent(filter)}`)).json())
      .entries;
  const results = async () =>
    (await entries()).filter(({ message }) => message?.role === "toolResult").length;
  await startFromPi(ownServer, lead, filter, "Build it [[tools:3:held]]");
  await expect.poll(async () => JSON.stringify(await entries())).toContain("npm run step-1");

  await collapseScratchpad(page);
  await page.goto(`/session?id=${lead}`);
  await expect(page.locator("#pi-chat-composer")).toBeVisible();
  const isMobile = await isMobileLayout(page);
  if (isMobile) await page.locator("#tree-toggle").click();
  await page.getByRole("tab", { name: "Projects" }).click();
  const row = page.locator(".sidebar-project-sessions .sidebar-row-with-menu").filter({ hasText: "Release 2.0" });
  await row.hover();
  await row.getByRole("button", { name: "More actions" }).click();
  await page.getByRole("menuitem", { name: "Pause swarm" }).click();
  if (isMobile) await page.getByRole("button", { name: "Close sidebar" }).click();

  // The command runs on.
  await expect(page.getByText("Pausing", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Stop now" })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("swarm-pausing.png") });
  expect(await results()).toBe(0);
  releaseRun(filter);
  await expect(page.getByText("Paused. Safe to leave.")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("swarm-paused.png") });
  // Its result is there, and the next of the three steps did not begin.
  expect(await results()).toBe(1);
  const all = JSON.stringify(await entries());
  expect(all).toContain("Output of step 1");
  expect(all).not.toContain("src/part-2.js");

  await page.getByRole("button", { name: "Resume swarm" }).click();
  await expect.poll(async () => JSON.stringify(await entries())).toContain("has resumed it now");
  await expect(page.getByText("Paused. Safe to leave.")).toBeHidden();
});

test("the swarm as a picture", async ({ page, ownServer }, testInfo) => {
  test.slow(); // the frames below take Safari long on a busy computer
  const cwd = realWorkingDir();
  const lead = writeIdleSession(ownServer.sessionsDir, "lead.jsonl", buildSession({ cwd }).entries);
  await post(ownServer, `/api/rename-session?id=${lead}`, { name: "Release 2.0" });
  const filter = await startFrom(ownServer, lead, "Length filter", cwd);
  const slider = await startFrom(ownServer, filter, "Slider on phone", cwd);
  const offline = await startFrom(ownServer, lead, "Offline maps", cwd);
  const login = await startFrom(ownServer, lead, "Login review", cwd);
  for (const name of ["Notes in German", "Notes in Thai"]) await startFrom(ownServer, lead, name, cwd);
  await startFromPi(ownServer, lead, filter, "Build it [[tools:3:held]]");
  await expect.poll(async () => (await swarmOf(ownServer, lead))[1].now).toBe("bash npm run step-1");
  askIn(ownServer, login, {
    question: "Merge the login PR?",
    reason: "All 212 tests pass.",
    recommended: "Merge",
    options: [{ label: "Merge" }, { label: "Wait" }],
  });
  await setLimits(ownServer, { memoryGB: 9999 });
  await startFromPi(ownServer, lead, offline, 1);
  await expect.poll(async () => (await swarmOf(ownServer, lead)).map(({ state }) => state)).toContain("held");

  await collapseScratchpad(page);
  await page.goto(`/session?id=${lead}`);
  await expect(page.locator("#pi-chat-composer")).toBeVisible();
  const toggle = page.getByRole("button", { name: "Show the swarm as a picture" });
  const look = () => toggle.evaluate((el) => getComputedStyle(el).backgroundColor);
  const lookOff = await look();
  await toggle.click();
  const picture = page.getByRole("region", { name: "The swarm as a picture" });
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.mouse.move(0, 300);
  await expect.poll(look).not.toBe(lookOff);
  await expect(picture.getByRole("link", { name: /Length filter.*Working.*npm run step-1/ })).toBeVisible();
  await expect(picture.getByRole("link", { name: /Offline maps.*Waiting for room/ })).toBeVisible();
  await expect(picture.getByRole("link", { name: /Login review.*Waiting for you/ })).toBeVisible();
  await expect(picture.getByText("2 done")).toBeVisible();
  await expect(page.locator("#pi-chat-composer")).toBeHidden();
  await expect(picture.getByText("Merge the login PR?")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("swarm-flow.png") });

  // No line or card outside what can be scrolled to, and on a phone none to the side.
  const overflow = await picture.locator(".swarm-canvas").evaluate((el) => el.scrollWidth - el.clientWidth);
  if (await isMobileLayout(page)) expect(overflow).toBeLessThanOrEqual(0);

  // A question is answered here too.
  const leadTop = () => page.locator(".swarm-lead a").evaluate((el) => Math.round(el.getBoundingClientRect().top));
  const before = await leadTop();
  await picture.getByRole("button", { name: /^Merge/ }).click();
  await expect(picture.getByText("Merge the login PR?")).toBeHidden();
  expect(await leadTop()).toBe(before);
  await page.screenshot({ path: testInfo.outputPath("swarm-answered.png") });

  // To a session and back to the picture, then to the chat.
  await picture.getByRole("link", { name: "Slider on phone" }).click();
  await expect(page).toHaveURL(new RegExp(encodeURIComponent(slider).slice(-20)));
  // The address changes first. What is recorded must not be the picture that was left.
  await expect(picture).toBeHidden();
  // No card moves once it is there, or a click hits another one.
  await page.evaluate(() => {
    const tops = ((window as any).leadTops = [] as number[]);
    const look = () => {
      const card = document.querySelector(".swarm-lead a");
      if (card) tops.push(Math.round(card.getBoundingClientRect().top));
      if (tops.length < 60) requestAnimationFrame(look);
    };
    look();
  });
  await page.goBack();
  await expect(picture).toBeVisible();
  await expect(picture.getByRole("button", { name: "Start anyway" })).toBeVisible();
  // Safari draws few frames a second on a busy computer.
  await expect.poll(() => page.evaluate(() => (window as any).leadTops.length), { timeout: 30_000 }).toBe(60);
  expect(new Set(await page.evaluate(() => (window as any).leadTops)).size).toBe(1);
  await picture.getByRole("link", { name: /Release 2.0/ }).click();
  await expect(picture).toBeHidden();
  await expect(page.locator("#pi-chat-composer")).toBeVisible();
  await expect.poll(look).toBe(lookOff);

  // The same by keyboard, also while writing.
  await page.locator("#pi-chat-message").focus();
  await page.keyboard.press("ControlOrMeta+Shift+E");
  await expect(picture).toBeVisible();
  await page.keyboard.press("ControlOrMeta+Shift+E");
  await expect(picture).toBeHidden();
  await expect(page.locator("#pi-chat-composer")).toBeVisible();

  // What shows a place in the chat shows the chat.
  await page.getByRole("button", { name: "Show the swarm as a picture" }).click();
  await expect(picture).toBeVisible();
  await openSessionOutline(page);
  await page.locator("#tree-container .tree-node").first().dispatchEvent("click");
  await expect(picture).toBeHidden();
});

test("a wide picture opens at its lead", async ({ page, ownServer }, testInfo) => {
  const cwd = realWorkingDir();
  const lead = writeIdleSession(ownServer.sessionsDir, "lead.jsonl", buildSession({ cwd }).entries);
  await post(ownServer, `/api/rename-session?id=${lead}`, { name: "Release 2.0" });
  for (let i = 1; i <= 9; i += 1) {
    const id = await startFrom(ownServer, lead, `Part ${i}`, cwd);
    await startFrom(ownServer, id, `Below ${i}`, cwd);
  }
  await collapseScratchpad(page);
  await page.goto(`/session?id=${lead}`);
  test.skip(await isMobileLayout(page), "one column there");
  await page.getByRole("button", { name: "Show the swarm as a picture" }).click();
  const canvas = page.locator(".swarm-canvas");
  const card = canvas.getByRole("link", { name: /Release 2.0/ });
  await expect(card).toBeVisible();
  await expect.poll(() => canvas.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeGreaterThan(200);
  const offMiddle = async () => {
    const [outer, inner] = [await canvas.boundingBox(), await card.boundingBox()];
    return Math.abs(outer!.x + outer!.width / 2 - inner!.x - inner!.width / 2);
  };
  await expect.poll(offMiddle).toBeLessThan(20);
  await page.screenshot({ path: testInfo.outputPath("swarm-wide.png") });
});
