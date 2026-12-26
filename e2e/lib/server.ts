import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { randomInt } from "node:crypto";
import { createServer } from "node:net";
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { BINARY, FIXTURES_SESSIONS, REPO_ROOT, TMP_DIR } from "./paths";

/** Directory holding the stub `pi` binary, prepended to PATH so chat works without real pi. */
const STUB_PI_DIR = join(REPO_ROOT, "e2e", "lib", "stub-pi");

function canListen(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const srv = createServer();
    srv.on("error", () => resolve(false));
    srv.listen(port, "127.0.0.1", () => srv.close(() => resolve(true)));
  });
}

/**
 * Each worker takes ports from its own block, because a spec may stop a server
 * and expect to get its port back: another worker must not take it meanwhile.
 */
const PORTS_PER_WORKER = 500;
const firstPort = 20_000 + (Number(process.env.TEST_PARALLEL_INDEX ?? 0) % 20) * PORTS_PER_WORKER;
let portsTaken = randomInt(PORTS_PER_WORKER);

/**
 * The next free port of this worker's block, below the range the OS hands out
 * itself. Going round the block keeps the latest ports from being used again.
 */
export async function findFreePort(): Promise<number> {
  for (let attempt = 0; attempt < PORTS_PER_WORKER; attempt++) {
    const port = firstPort + (portsTaken++ % PORTS_PER_WORKER);
    if (await canListen(port)) return port;
  }
  throw new Error("could not find a free port");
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

async function waitForReady(
  baseURL: string,
  child: ChildProcess,
  timeoutMs = 15000,
): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let lastErr: unknown;
  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(`server for ${baseURL} exited: ${child.exitCode ?? child.signalCode}`);
    }
    try {
      const res = await fetch(baseURL + "/", { redirect: "manual" });
      if (res.status > 0) return;
    } catch (err) {
      lastErr = err;
    }
    await new Promise((r) => setTimeout(r, 10));
  }
  throw new Error(`server did not become ready at ${baseURL}: ${String(lastErr)}`);
}

export interface ServerOptions {
  withFixtures?: boolean;
  /** PI_WEB_TOKEN; auth is off when empty. */
  token?: string;
  /** Extra environment for the server and the stub pi it spawns. */
  env?: Record<string, string>;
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
  return launchServer(agentDir, await findFreePort(), options);
}

/** Start pi-web on an existing agent dir and port, e.g. to bring a stopped one back. */
export async function launchServer(
  agentDir: string,
  port: number,
  { token = "", env = {} }: Pick<ServerOptions, "token" | "env"> = {},
): Promise<StartedServer> {
  ensureBinary();
  // Otherwise waitForReady() would take the other server's answer for ours.
  if (!(await canListen(port))) throw new Error(`port ${port} is already in use`);
  const sessionsDir = join(agentDir, "sessions");
  const baseURL = `http://127.0.0.1:${port}`;

  const child = spawn(BINARY, ["-p", String(port), "-host", "127.0.0.1"], {
    cwd: REPO_ROOT,
    env: {
      ...process.env,
      PI_CODING_AGENT_DIR: agentDir,
      // Prepend stub `pi` so chat workers spawn the fake, never the real pi.
      PATH: `${STUB_PI_DIR}:${process.env.PATH ?? ""}`,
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
