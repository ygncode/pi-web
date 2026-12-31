import { execFileSync } from "node:child_process";
import { test, expect } from "../lib/test";
import { releaseEnd } from "../lib/chat";
import { startQuietServer } from "../lib/machines";
import { launchServer, stopServerAndWait, type StartedServer } from "../lib/server";
import { buildSession, realWorkingDir, uniqueSessionName, writeIdleSession } from "../lib/sessions";

// Runs that end with pi-web are one entry of the inbox. No page shows it yet, so this asks
// the API, of the real program and with real processes to kill.

let server: StartedServer;
let RUNNING: string[];
let IDLE: string;
let ENDED: string;

test.beforeEach(({ browserName, isMobile }, testInfo) => {
  test.skip(browserName !== "chromium" || isMobile, "no page is involved");
  // The stub's release files go by these names.
  [IDLE, ENDED, ...RUNNING] = ["idle", "ended", "one", "two", "three"].map((name) =>
    uniqueSessionName(testInfo, name),
  );
});
test.afterEach(async () => {
  if (server) await stopServerAndWait(server);
});

const chat = async (id: string, message: string) => {
  const body = new FormData();
  body.set("message", message);
  const sent = await fetch(`${server.baseURL}/api/chat?id=${id}`, { method: "POST", body });
  expect(sent.status).toBe(202);
};

type Entry = { kind: string; text: string; sessionId: string; sessions?: { sessionId: string }[] };
const inbox = async () => {
  const { entries } = await (await fetch(`${server.baseURL}/api/inbox`)).json();
  return (entries as Entry[]).map(({ kind, text, sessionId, sessions }) =>
    sessions
      ? { kind, how: text, sessions: sessions.map((each) => each.sessionId).sort() }
      : { kind, sessionId },
  );
};

const isRunning = async (id: string) =>
  (await (await fetch(`${server.baseURL}/api/worker-status?id=${id}`)).json()).state === "running";

/** A pi-web with runs that wait, a session that does nothing and one that has just ended. */
async function startRuns(name: string, env: Record<string, string> = {}) {
  server = await startQuietServer(name, { env });
  const { entries } = buildSession({ cwd: realWorkingDir() });
  for (const id of [...RUNNING, IDLE, ENDED]) writeIdleSession(server.sessionsDir, id, entries);
  for (const id of RUNNING) await chat(id, "long work [[tools:1:held]]");
  for (const id of RUNNING) await expect.poll(() => isRunning(id)).toBe(true);
  await chat(ENDED, "quick");
  await expect.poll(inbox).toEqual([{ kind: "finished", sessionId: ENDED }]);
}

async function startAgain() {
  server = await launchServer(server.agentDir, Number(new URL(server.baseURL).port));
}

const gone = () =>
  new Promise<void>((resolve) => server.child.once("exit", () => resolve()));

function pidsBelow(root: number): number[] {
  const lines = execFileSync("ps", ["-eo", "pid=,ppid="], { encoding: "utf8" }).trim().split("\n");
  const processes = lines.map((line) => line.trim().split(/\s+/).map(Number));
  const below = (pid: number): number[] =>
    processes.filter(([, parent]) => parent === pid).flatMap(([child]) => [child, ...below(child)]);
  return below(root);
}

/** What systemd does with a service: everything in it gets the signal, the pis too. */
async function signalAll(signal: NodeJS.Signals) {
  const ended = gone();
  const pids = pidsBelow(server.child.pid!);
  expect(pids.length).toBeGreaterThanOrEqual(RUNNING.length);
  for (const pid of [...pids, server.child.pid!]) process.kill(pid, signal);
  await ended;
}

const restart = (kind: string, how: string, sessions = RUNNING) => [
  { kind, how, sessions: [...sessions].sort() },
  { kind: "finished", sessionId: ENDED },
];

const endings: Record<string, { end: () => Promise<void>; kind: string; how: string }> = {
  "pi-web is killed": {
    end: async () => {
      const ended = gone();
      server.child.kill("SIGKILL");
      await ended;
    },
    kind: "cut_off",
    how: "unknown",
  },
  "pi-web and all its pis are killed": {
    end: () => signalAll("SIGKILL"),
    kind: "cut_off",
    how: "unknown",
  },
  "a service stops pi-web and all its pis": {
    end: () => signalAll("SIGTERM"),
    kind: "cut_off",
    how: "signal",
  },
  "pi-web alone is stopped": {
    end: () => stopServerAndWait(server),
    kind: "cut_off",
    how: "signal",
  },
  "the user restarts it on the page": {
    end: async () => {
      const ended = gone();
      const headers = { Origin: server.baseURL };
      const asked = await fetch(`${server.baseURL}/api/restart`, { method: "POST", headers });
      expect(asked.status).toBe(200);
      await ended;
    },
    kind: "restarted",
    how: "user",
  },
  "a program asks for the restart": {
    end: async () => {
      const ended = gone();
      expect((await fetch(`${server.baseURL}/api/restart`, { method: "POST" })).status).toBe(200);
      await ended;
    },
    kind: "cut_off",
    how: "request",
  },
};

for (const [ending, { end, kind, how }] of Object.entries(endings)) {
  test(`the runs are one entry when ${ending}`, async ({}, testInfo) => {
    await startRuns(`restart-inbox-${testInfo.testId}`);
    await end();
    await startAgain();
    await expect.poll(inbox, { timeout: 15000 }).toEqual(restart(kind, how));
    // pi-web starts none of them again.
    const { workers } = await (await fetch(`${server.baseURL}/api/metrics`)).json();
    expect(workers ?? []).toEqual([]);

    // One that goes on leaves the entry, and another restart does not tell it again.
    await chat(RUNNING[0], "go on");
    const left = RUNNING.slice(1);
    await expect.poll(inbox).toEqual([
      { kind: "finished", sessionId: RUNNING[0] },
      ...restart(kind, how, left),
    ]);
    await stopServerAndWait(server);
    await startAgain();
    await new Promise((resolve) => setTimeout(resolve, 2500));
    expect(await inbox()).toEqual([
      { kind: "finished", sessionId: RUNNING[0] },
      ...restart(kind, how, left),
    ]);
  });
}

test("there is no entry while the pis outlive their pi-web", async ({}, testInfo) => {
  await startRuns(`restart-inbox-${testInfo.testId}`, { STUB_PI_OUTLIVES: "held" });
  const ended = gone();
  server.child.kill("SIGKILL");
  await ended;
  await startAgain();
  await new Promise((resolve) => setTimeout(resolve, 3000));
  expect(await inbox()).toEqual([{ kind: "finished", sessionId: ENDED }]);
  for (const id of [...RUNNING, ENDED]) releaseEnd(id);
  await expect.poll(inbox, { timeout: 15000 }).toEqual(restart("cut_off", "unknown"));
});
