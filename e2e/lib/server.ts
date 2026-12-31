import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { randomInt } from "node:crypto";
import { createServer, type Server } from "node:net";
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { BINARY, FIXTURES_SESSIONS, REPO_ROOT, TMP_DIR } from "./paths";

/** Directory holding the stub `pi` binary, prepended to PATH so chat works without real pi. */
export const STUB_PI_DIR = join(REPO_ROOT, "e2e", "lib", "stub-pi");

// 20000-24999, each with a lock port 5000 above it. All of them are below the range
// the OS hands out itself, and below 31415, where the developer's own pi-web runs.
const FIRST_PORT = 20_000;
const PORT_COUNT = 5_000;
const portLocks = new Map<number, Server>();

/** Resolves to undefined when the port is taken. */
function listen(port: number): Promise<Server | undefined> {
  return new Promise((resolve) => {
    const srv = createServer();
    srv.on("error", () => resolve(undefined));
    srv.listen(port, "127.0.0.1", () => resolve(srv));
  });
}

/**
 * A free port that stays reserved until releasePort(), also while its server is
 * stopped, so that no other worker or test run takes it before a spec brings the
 * server back. Listening on the lock port is the reservation: only one process
 * can, and the OS ends it with the process, however that dies.
 */
export async function reservePort(): Promise<number> {
  for (let attempt = 0; attempt < 200; attempt++) {
    const port = FIRST_PORT + randomInt(PORT_COUNT);
    const lock = await listen(port + PORT_COUNT);
    if (!lock) continue;
    const probe = await listen(port);
    if (probe) {
      await new Promise((resolve) => probe.close(resolve));
      lock.unref();
      portLocks.set(port, lock);
      return port;
    }
    lock.close();
  }
  throw new Error("could not find a free port");
}

/** For when a server will not come back. */
export function releasePort({ baseURL }: StartedServer): void {
  const port = Number(new URL(baseURL).port);
  portLocks.get(port)?.close();
  portLocks.delete(port);
}

/** Build the binary only if it is missing. CI is expected to `make build` beforehand. */
export function ensureBinary(): void {
  if (existsSync(BINARY)) return;
  console.log("[e2e] pi-web binary missing — running `make build` (CI should prebuild)...");
  const res = spawnSync("make", ["build"], { cwd: REPO_ROOT, stdio: "inherit" });
  if (res.status !== 0) {
    throw new Error("`make build` failed; build the binary before running e2e tests");
  }
}

/** Create a fresh temp agent dir seeded with the committed sanitized fixtures. */
export function seedAgentDir(
  name = "agent",
  { withFixtures = true } = {},
): { agentDir: string; sessionsDir: string } {
  const agentDir = join(TMP_DIR, name);
  const sessionsDir = join(agentDir, "sessions");
  rmSync(agentDir, { recursive: true, force: true });
  mkdirSync(sessionsDir, { recursive: true });
  if (withFixtures) cpSync(FIXTURES_SESSIONS, sessionsDir, { recursive: true });
  return { agentDir, sessionsDir };
}

/**
 * Waits until `child` prints its address, which it does once the port is its
 * own. An answer from the port would not tell whose server it is.
 */
function waitForReady(baseURL: string, child: ChildProcess, timeoutMs = 15000): Promise<void> {
  return new Promise((resolve, reject) => {
    let output = "";
    const fail = (reason: string) => {
      clearTimeout(timer);
      reject(new Error(`server for ${baseURL} ${reason}:\n${output}`));
    };
    const timer = setTimeout(() => fail("did not become ready"), timeoutMs);
    child.stdout?.on("data", (data) => {
      output += data;
      if (!output.includes(`Pi Web -> ${baseURL}\n`)) return;
      clearTimeout(timer);
      resolve();
    });
    child.stderr?.on("data", (data) => (output += data));
    // "close" and not "exit": by then all output has arrived.
    child.once("close", (code, signal) => fail(`exited (${code ?? signal})`));
  });
}

export interface ServerOptions {
  withFixtures?: boolean;
  /** PI_WEB_TOKEN; auth is off when empty. */
  token?: string;
  /** Extra environment for the server and the stub pi it spawns. */
  env?: Record<string, string>;
  /** More command-line flags. */
  args?: string[];
  /** Fill the sessions dir before the server first reads it. */
  prepare?: (sessionsDir: string) => void;
}

export interface StartedServer {
  baseURL: string;
  agentDir: string;
  sessionsDir: string;
  child: ChildProcess;
}

/**
 * Start a pi-web instance. `name` picks its temp agent dir under e2e/.tmp, so a
 * spec that mutates server-wide settings can run a private instance instead of
 * leaking into the shared one every other spec reads. `withFixtures: false`
 * starts it with no sessions at all (first run).
 */
export async function startServer(
  name = "agent",
  { withFixtures = true, prepare, ...options }: ServerOptions = {},
): Promise<StartedServer> {
  const { agentDir, sessionsDir } = seedAgentDir(name, { withFixtures });
  prepare?.(sessionsDir);
  const server = await launchServer(agentDir, await reservePort(), options);
  await switchCatOff(server, options.token);
  return server;
}

/** From 23:00 to 07:00 the cat covers the page and takes the clicks, also in tests. */
async function switchCatOff({ baseURL }: StartedServer, token?: string): Promise<void> {
  const saved = await fetch(`${baseURL}/api/settings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify({ settings: { "pi-web:v1:cat:enabled": "false" } }),
  });
  if (!saved.ok) throw new Error(`could not switch the cat off: HTTP ${saved.status}`);
}

/** Start pi-web on an existing agent dir and port, e.g. to bring a stopped one back. */
export async function launchServer(
  agentDir: string,
  port: number,
  { token = "", env = {}, args = [] }: Pick<ServerOptions, "token" | "env" | "args"> = {},
): Promise<StartedServer> {
  ensureBinary();
  const sessionsDir = join(agentDir, "sessions");
  const baseURL = `http://127.0.0.1:${port}`;
  const received = join(agentDir, "received");
  mkdirSync(received, { recursive: true });

  const child = spawn(BINARY, ["-p", String(port), "-host", "127.0.0.1", ...args], {
    cwd: REPO_ROOT,
    env: {
      ...process.env,
      PI_CODING_AGENT_DIR: agentDir,
      // Prepend stub `pi` so chat workers spawn the fake, never the real pi.
      PATH: `${STUB_PI_DIR}:${process.env.PATH ?? ""}`,
      STUB_PI_RECEIVED: received,
      // Always set, so the dev's own token never reaches a test server.
      PI_WEB_TOKEN: token,
      // Lower the large-session truncation thresholds so the load-earlier spec
      // can exercise pagination with a ~150-entry session instead of rendering
      // thousands of messages (which flaked under parallel CPU contention).
      // Comfortably above every other spec's session size (max ~34 entries).
      // Keep in sync with tests/load-earlier.spec.ts.
      PI_WEB_LARGE_SESSION_THRESHOLD: "100",
      PI_WEB_LARGE_SESSION_TAIL_ENTRIES: "50",
      ...env,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout?.on("data", (d) => process.stdout.write(`[pi-web] ${d}`));
  child.stderr?.on("data", (d) => process.stderr.write(`[pi-web] ${d}`));

  await waitForReady(baseURL, child);
  await fetch(baseURL, { redirect: "manual" }); // connects at once, answered when it serves
  return { baseURL, agentDir, sessionsDir, child };
}

export function stopServer(pid: number): void {
  try {
    process.kill(pid, "SIGTERM");
  } catch {
    /* already gone */
  }
}

/** Stop a server and wait until it is gone, so its port can be used again. */
export async function stopServerAndWait({ child }: StartedServer): Promise<void> {
  if (child.exitCode !== null || child.signalCode !== null) return;
  const exited = new Promise((resolve) => child.once("exit", resolve));
  child.kill("SIGTERM");
  await exited;
}
