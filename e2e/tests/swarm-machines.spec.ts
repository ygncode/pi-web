import { test, expect, collapseScratchpad } from "../lib/test";
import { releaseRun } from "../lib/chat";
import { lowDensityInWebKit } from "../lib/density";
import {
  addRemote,
  api,
  HUB_TOKEN,
  REMOTE_TOKEN,
  removeTwoMachines,
  signIn,
  startTwoMachines,
  type TwoMachines,
} from "../lib/machines";
import { stopServerAndWait } from "../lib/server";
import { buildSession, realWorkingDir, writeIdleSession } from "../lib/sessions";

// See "Back and forward in WebKit" in docs/dev/e2e-testing.md.
test.use({ serviceWorkers: "block" });

test.use(lowDensityInWebKit);
test.describe.configure({ timeout: 90_000 });

let machines: TwoMachines;
test.beforeEach(async ({}, testInfo) => {
  machines = await startTwoMachines(`swarm-${testInfo.project.name.replace(/\W/g, "")}-${testInfo.testId}-${testInfo.repeatEachIndex}`);
  await addRemote(machines);
});
test.afterEach(() => removeTwoMachines(machines));

test("a session that the lead started on another machine is in its picture", async ({ page }, testInfo) => {
  const { hub, remote } = machines;
  const cwd = realWorkingDir();
  const lead = writeIdleSession(hub.sessionsDir, "lead.jsonl", buildSession({ cwd }).entries);
  await api(hub, HUB_TOKEN, `/api/rename-session?id=${lead}`, { body: { name: "Release 2.0" } });
  // As pi-web-ctl --machine does, from a program of the lead's pi.
  const command =
    `curl -s -H 'Authorization: Bearer ${HUB_TOKEN}' -H 'Content-Type: application/json' ` +
    `-d '{"path":"${cwd}"}' ${hub.baseURL}/m/pirc/api/new-session`;
  const ran = await api(hub, HUB_TOKEN, `/api/bash?id=${lead}`, { body: { id: "start", command } });
  expect(ran.status).toBe(202);
  const swarm = async () => {
    const answer = await api(hub, HUB_TOKEN, `/api/swarm?id=${lead}`);
    return answer.ok ? (await answer.json()).sessions : [];
  };
  await expect.poll(async () => (await swarm()).length, { timeout: 15_000 }).toBe(2);
  const { id, machine } = (await swarm())[1];
  expect(machine).toBe("pirc");
  await api(remote, REMOTE_TOKEN, `/api/rename-session?id=${id}`, { body: { name: "Arm build" } });

  await collapseScratchpad(page);
  await signIn(page, hub);
  await page.goto(`${hub.baseURL}/session?id=${lead}`);
  await page.getByRole("button", { name: "Show the swarm as a picture" }).click();
  const picture = page.getByRole("region", { name: "The swarm as a picture" });
  const card = picture.getByRole("link", { name: /Arm build.*pirc/ });
  await expect(card).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("swarm-machines.png") });
  await card.click();
  await expect(page).toHaveURL(new RegExp(`/m/pirc/session\\?id=`));
  await page.goBack();

  // Its run ends there, and the lead gets the answer here. Then it asks.
  const say = async (message: string) => {
    const form = new FormData();
    form.set("message", message);
    const answer = await fetch(`${remote.baseURL}/api/chat?id=${id}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${REMOTE_TOKEN}` },
      body: form,
    });
    expect(answer.ok).toBe(true);
  };
  await say("Build it");
  await picture.getByRole("link", { name: /Release 2.0/ }).click();
  const report = page.locator("#messages .user-message", { hasText: "this session has finished its run" });
  await expect(report).toHaveCount(1, { timeout: 30_000 });
  await expect(page.locator("#messages").getByText("Arm build on pirc").first()).toBeVisible();

  // A pause reaches it there, at the end of its step, and a resume lets it go on.
  await page.getByRole("button", { name: "Show the swarm as a picture" }).click();
  await say("Work [[tools:3:held]]");
  await expect(picture.getByRole("link", { name: /Arm build.*Working/ })).toBeVisible({ timeout: 30_000 });
  await picture.getByRole("button", { name: "Pause swarm" }).click();
  await expect(picture.getByText("Pausing", { exact: true })).toBeVisible();
  await releaseRun(id);
  await expect(picture.getByText("Paused. Safe to leave.")).toBeVisible({ timeout: 30_000 });
  await page.screenshot({ path: testInfo.outputPath("swarm-machines-paused.png") });
  const queued = async () => {
    const answer = await api(remote, REMOTE_TOKEN, `/api/swarm?id=${id}`);
    return answer.ok && (await answer.json()).paused;
  };
  expect(await queued()).toBe(true);
  await picture.getByRole("button", { name: "Resume swarm" }).first().click();
  await expect.poll(queued).toBe(false);

  await stopServerAndWait(remote);
  await page.reload();
  await page.getByRole("button", { name: "Show the swarm as a picture" }).click();
  await expect(picture.getByRole("link", { name: /Arm build.*Machine does not answer/ })).toBeVisible();
});

test("a session waits for room on its machine, and the lead's page says so", async ({ page }, testInfo) => {
  const { hub, remote } = machines;
  const cwd = realWorkingDir();
  const lead = writeIdleSession(hub.sessionsDir, "lead.jsonl", buildSession({ cwd }).entries);
  await api(hub, HUB_TOKEN, `/api/rename-session?id=${lead}`, { body: { name: "Release 2.0" } });
  const setMemory = async (memoryGB: number) => {
    const answer = await fetch(`${remote.baseURL}/api/swarm-rules`, {
      method: "POST",
      headers: { Authorization: `Bearer ${REMOTE_TOKEN}`, "Content-Type": "application/json", Origin: remote.baseURL },
      body: JSON.stringify({ limits: { running: 0, memoryGB, diskGB: 0, load: 0 } }),
    });
    expect(answer.ok).toBe(true);
  };
  await setMemory(9999);
  // As pi-web-ctl does, from programs of the lead's pi.
  const byLead = async (id: string, path: string, body: unknown) => {
    const command =
      `curl -s -H 'Authorization: Bearer ${HUB_TOKEN}' -H 'Content-Type: application/json' ` +
      `-d '${JSON.stringify(body)}' '${hub.baseURL}/m/pirc${path}'`;
    await expect
      .poll(async () => (await api(hub, HUB_TOKEN, `/api/bash?id=${lead}`, { body: { id, command } })).status)
      .toBe(202);
  };
  const away = async () => {
    const answer = await api(hub, HUB_TOKEN, `/api/swarm?id=${lead}`);
    return answer.ok ? (await answer.json()).sessions[1] : undefined;
  };
  await byLead("start", "/api/new-session", { path: cwd });
  await expect.poll(async () => (await away())?.id, { timeout: 15_000 }).toBeTruthy();
  const { id } = await away();
  await api(remote, REMOTE_TOKEN, `/api/rename-session?id=${id}`, { body: { name: "Arm build" } });
  await byLead("say", `/api/chat/queue?id=${id}`, { message: "Build it" });
  await expect.poll(async () => (await away()).state).toBe("held");

  await collapseScratchpad(page);
  await signIn(page, hub);
  await page.goto(`${hub.baseURL}/session?id=${lead}`);
  const card = page.getByRole("region", { name: "Waiting for room on pirc" });
  await expect(card.getByText("Arm build")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("swarm-machines-held.png") });
  await card.getByRole("button", { name: "Start anyway" }).click();
  await expect(card).toBeHidden();
  await expect.poll(async () => (await away()).endKnown, { timeout: 30_000 }).toBe(true);
  const { entries } = await (await api(remote, REMOTE_TOKEN, `/api/session?id=${id}`)).json();
  expect(JSON.stringify(entries)).toContain("You are one session of the swarm");
});
