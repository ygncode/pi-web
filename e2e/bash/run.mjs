#!/usr/bin/env node
// Check "!" commands (docs/sequence-flows/user-commands.md) against the real pi, so
// that the stub in e2e/lib/stub-pi stays true. Works like e2e/compaction/run.mjs: the
// built ./pi-web, a throwaway agent dir, real `pi --mode rpc`, a faux model.
//
//   make build && node e2e/bash/run.mjs   # --keep leaves the temp dir
//
// Needs: pi on PATH. Not part of make check.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { homedir, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const BINARY = join(REPO, "pi-web");
const TOKEN = "bash-e2e";
const keep = process.argv.includes("--keep");

const root = mkdtempSync(join(tmpdir(), "pi-web-bash-"));
const agentDir = join(root, "agent");
const projectDir = join(root, "project");
let server;
let failures = 0;

function check(name, ok, detail = "") {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${!ok && detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(what, fn, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const value = await fn();
    if (value) return value;
    await sleep(150);
  }
  throw new Error(`timed out waiting for ${what}`);
}

function freePort() {
  return new Promise((ok, fail) => {
    const srv = createServer();
    srv.on("error", fail);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => ok(port));
    });
  });
}

function setup() {
  mkdirSync(join(agentDir, "extensions"), { recursive: true });
  mkdirSync(join(agentDir, "sessions"), { recursive: true });
  mkdirSync(projectDir, { recursive: true });
  // pi downloads fd and ripgrep into <agentDir>/bin on first start; reuse
  // binaries that already exist so a fresh agent dir starts fast.
  mkdirSync(join(agentDir, "bin"), { recursive: true });
  for (const tool of ["fd", "rg"]) {
    const found = [join(homedir(), ".pi/agent/bin", tool), ...(process.env.PATH ?? "").split(":").map((d) => join(d, tool))]
      .find((p) => existsSync(p));
    if (found) symlinkSync(found, join(agentDir, "bin", tool));
  }
  // Slow enough (a few seconds per answer) that a command can run beside one. The
  // answer says what the model was given.
  writeFileSync(
    join(agentDir, "extensions/faux.ts"),
    `import { appendFileSync } from "node:fs";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { fauxProvider, fauxAssistantMessage } from "@earendil-works/pi-ai";
export default function (pi: ExtensionAPI) {
  const faux = fauxProvider({ provider: "faux", models: [{ id: "faux-1" }], tokensPerSecond: 14 });
  faux.setResponses(Array.from({ length: 20 }, () => (context: any) => {
    appendFileSync(process.env.BASH_CHECK_LOG!, JSON.stringify(context.messages) + "\\n");
    return fauxAssistantMessage("lorem ipsum dolor sit amet consectetur ".repeat(5));
  }));
  pi.registerProvider(faux.provider as any);
}
`,
  );
  writeFileSync(
    join(agentDir, "settings.json"),
    JSON.stringify({
      defaultProvider: "faux",
      defaultModel: "faux-1",
      quietStartup: true,
      compaction: { enabled: false },
    }),
  );
}

const modelLog = join(root, "model.jsonl");
const env = { ...process.env, BASH_CHECK_LOG: modelLog, PI_CODING_AGENT_DIR: agentDir, PI_WEB_TOKEN: TOKEN };

async function startServer() {
  const port = await freePort();
  const log = openSync(join(root, "pi-web.log"), "w");
  server = spawn(BINARY, ["-p", String(port), "-host", "127.0.0.1"], { env, cwd: root, stdio: ["ignore", log, log] });
  const base = `http://127.0.0.1:${port}`;
  await waitFor("pi-web", () => fetch(base).then(() => true, () => false));
  return base;
}


function api(base) {
  const headers = { "X-Pi-Token": TOKEN };
  const call = async (path, id, body) => {
    const res = await fetch(`${base}${path}?id=${encodeURIComponent(id)}`, {
      headers: body ? { ...headers, "Content-Type": "application/json" } : headers,
      ...(body && { method: "POST", body: JSON.stringify(body) }),
    });
    return { http: res.status, ...(await res.json().catch(() => ({}))) };
  };
  return {
    call,
    status: (id) => call("/api/worker-status", id),
    bash: (id, command, excludeFromContext = false) => call("/api/bash", id, { command, excludeFromContext }),
    chat: async (id, message) => {
      const body = new FormData();
      body.set("message", message);
      const res = await fetch(`${base}/api/chat?id=${encodeURIComponent(id)}`, { method: "POST", headers, body });
      return res.status;
    },
  };
}

function entriesOf(id) {
  const dir = readdirSync(join(agentDir, "sessions")).find((d) => existsSync(join(agentDir, "sessions", d, id)));
  return readFileSync(join(agentDir, "sessions", dir, id), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
}

const alive = (marker) => spawnSync("pgrep", ["-f", marker]).status === 0;

async function main() {
  setup();
  const pi = api(await startServer());
  const { id } = await pi.call("/api/new-session", "", { path: projectDir });
  await pi.call("/api/set-model", id, { provider: "faux", modelId: "faux-1" });
  const commands = () => entriesOf(id).filter((e) => e.message?.role === "bashExecution");
  const idle = () => waitFor("idle", async () => (await pi.status(id)).state === "idle");
  const saved = (n) => waitFor(`command ${n} in the file`, () => commands().length >= n && commands());

  // In a new session, before any message.
  check("accepted", (await pi.bash(id, "pwd; echo shown-to-pi")).http === 202);
  let list = await saved(1);
  check("runs in the project folder", list[0].message.output.startsWith(realpathSync(projectDir)), list[0].message.output);
  check("exit code 0 is stored", list[0].message.exitCode === 0);
  await idle();
  await pi.bash(id, "echo hidden-from-pi; exit 3", true);
  list = await saved(2);
  check("a failing command keeps its exit code", list[1].message.exitCode === 3);
  check("!! is stored as excluded", list[1].message.excludeFromContext === true);
  await idle();

  await pi.chat(id, "What did I run?");
  await waitFor("the model", () => existsSync(modelLog));
  const given = readFileSync(modelLog, "utf8");
  check("the model gets the output of !", given.includes("shown-to-pi"));
  check("the model does not get the output of !!", !given.includes("hidden-from-pi"));

  // Beside the response.
  check("runs beside a response", (await pi.bash(id, "echo beside")).http === 202);
  const beside = await waitFor("the end of the command", async () => {
    const status = await pi.status(id);
    return status.bash?.[0]?.state === "done" && status;
  });
  check("shown while the response goes on", beside.state === "running" && !beside.bashOnly && beside.bash[0].output === "beside\n");
  check("pi writes it only after the response", commands().length === 2);
  await saved(3);
  await idle();
  check("no longer listed once saved", !(await pi.status(id)).bash);
  // pi-web's titles are side entries by design.
  const all = entriesOf(id).filter((e) => e.parentId !== undefined && e.type !== "session_info");
  check("the session has no branch", all.slice(1).every((e, i) => e.parentId === all[i].id));

  // Stop, a second command, input, a message while a command runs.
  const marker = `sleep 31${Date.now() % 100000}`;
  await pi.bash(id, `echo started; ${marker}; echo not-reached`);
  await waitFor("live output", async () => (await pi.status(id)).bash?.[0]?.output === "started\n");
  check("only a command: bashOnly", (await pi.status(id)).bashOnly === true);
  const second = await pi.bash(id, "echo second");
  check("a second command is refused", second.http === 409 && second.reason === "bash");
  const compact = await pi.call("/api/compact", id, {});
  check("a compaction is refused", compact.http === 409, JSON.stringify(compact));
  const answersBefore = readFileSync(modelLog, "utf8").split("\n").length;
  await pi.chat(id, "Sent during a command");
  await waitFor("an answer beside the command", () => readFileSync(modelLog, "utf8").split("\n").length > answersBefore);
  check("a message does not stop the command", alive(marker));
  await pi.call("/api/bash/stop", id, {});
  await waitFor("the stopped command", async () => !alive(marker));
  check("stop ends the process", true);
  check("stop leaves the response running", (await pi.status(id)).state === "running");
  list = await saved(4);
  check("stored as cancelled with its output", list[3].message.cancelled && list[3].message.output === "started\n");
  await idle();

  await pi.bash(id, "read answer; echo end:$?");
  list = await saved(5);
  check("a question gets no input and ends", list[4].message.output === "end:1\n", list[4].message.output);
  await idle();
  await pi.bash(id, "seq 1 5000");
  list = await saved(6);
  check("long output is cut to its end", list[5].message.truncated && list[5].message.output.trimEnd().endsWith("5000"));
  await idle();

  // Stopping pi-web must not leave a command behind.
  const last = `sleep 32${Date.now() % 100000}`;
  await pi.bash(id, last);
  await waitFor("the command", () => alive(last));
  server.kill("SIGTERM");
  await new Promise((done) => server.once("exit", done));
  check("pi-web's own stop ends the command", !alive(last));
}

try {
  await main();
} catch (error) {
  failures += 1;
  console.error(error);
} finally {
  if (server?.exitCode === null) server.kill("SIGTERM");
  if (keep || failures) console.log(`kept ${root}`);
  else rmSync(root, { recursive: true, force: true });
}
console.log(failures ? `${failures} failed` : "all passed");
process.exit(failures ? 1 : 0);
