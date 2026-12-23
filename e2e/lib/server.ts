import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { BINARY, FIXTURES_SESSIONS, REPO_ROOT, TMP_DIR } from "./paths";

/** Directory holding the stub `pi` binary, prepended to PATH so chat works without real pi. */
const STUB_PI_DIR = join(REPO_ROOT, "e2e", "lib", "stub-pi");

export async function findFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      if (addr && typeof addr === "object") {
        const { port } = addr;
        srv.close(() => resolve(port));
      } else {
        srv.close(() => reject(new Error("could not determine free port")));
      }
    });
  });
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

async function waitForReady(baseURL: string, timeoutMs = 15000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let lastErr: unknown;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(baseURL + "/", { redirect: "manual" });
      if (res.status > 0) return;
    } catch (err) {
      lastErr = err;
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`server did not become ready at ${baseURL}: ${String(lastErr)}`);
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
  { withFixtures = true } = {},
): Promise<StartedServer> {
  ensureBinary();
  const { agentDir, sessionsDir } = seedAgentDir(name, { withFixtures });
  const port = await findFreePort();
  const baseURL = `http://127.0.0.1:${port}`;

  const child = spawn(BINARY, ["-p", String(port), "-host", "127.0.0.1"], {
    cwd: REPO_ROOT,
    env: {
      ...process.env,
      PI_CODING_AGENT_DIR: agentDir,
      // Prepend stub `pi` so chat workers spawn the fake, never the real pi.
      PATH: `${STUB_PI_DIR}:${process.env.PATH ?? ""}`,
      // Ensure auth is off for tests regardless of the dev's shell env.
      PI_WEB_TOKEN: "",
      // Lower the large-session truncation thresholds so the load-earlier spec
      // can exercise pagination with a ~150-entry session instead of rendering
      // thousands of messages (which flaked under parallel CPU contention).
      // Comfortably above every other spec's session size (max ~34 entries).
      // Keep in sync with tests/load-earlier.spec.ts.
      PI_WEB_LARGE_SESSION_THRESHOLD: "100",
      PI_WEB_LARGE_SESSION_TAIL_ENTRIES: "50",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout?.on("data", (d) => process.stdout.write(`[pi-web] ${d}`));
  child.stderr?.on("data", (d) => process.stderr.write(`[pi-web] ${d}`));

  await waitForReady(baseURL);
  return { baseURL, agentDir, sessionsDir, child };
}

export function stopServer(pid: number): void {
  try {
    process.kill(pid, "SIGTERM");
  } catch {
    /* already gone */
  }
}
