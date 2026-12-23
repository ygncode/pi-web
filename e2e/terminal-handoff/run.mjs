#!/usr/bin/env node
// End-to-end check for web -> terminal streaming (docs/sequence-flows/web-to-terminal.md).
//
// Drives the real thing in a throwaway agent dir: the built ./pi-web on a free
// port, real `pi --mode rpc` workers spawned by it, and a real interactive
// `pi` (TUI) in a detached tmux session standing in for the user's terminal.
// The terminal must be the TUI: the extension is deliberately inert in RPC
// mode (pi-web's own workers load it too). Answers come from pi-ai's faux
// provider, so no API keys or network are needed.
//
// Never touches ~/.pi, the user's pi-web service, or real sessions.
//
//   make build && node e2e/terminal-handoff/run.mjs
//
// Needs: pi (>= 1.11) and tmux on PATH. Not part of make check.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { homedir, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const BINARY = join(REPO, "pi-web");
const TOKEN = "terminal-handoff-e2e";
const TMUX = `pi-web-handoff-${process.pid}`;
const keep = process.argv.includes("--keep");

const root = mkdtempSync(join(tmpdir(), "pi-web-handoff-"));
const agentDir = join(root, "agent");
const modelLog = join(root, "terminal-models.log");
const projectDir = join(root, "project");
let server;
let failures = 0;
const timeline = [];

function check(name, ok, detail = "") {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(what, fn, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const value = await fn();
    if (value) return value;
    await sleep(200);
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

function tmux(...args) {
  return spawnSync("tmux", args, { encoding: "utf8" });
}
// Includes scrollback, so warnings that scrolled off are still seen.
const screen = () => tmux("capture-pane", "-p", "-S", "-200", "-t", TMUX).stdout ?? "";
const type = (text) => tmux("send-keys", "-t", TMUX, "-l", text);
const enter = () => tmux("send-keys", "-t", TMUX, "Enter");

function setup() {
  mkdirSync(join(agentDir, "extensions"), { recursive: true });
  mkdirSync(join(agentDir, "sessions"), { recursive: true });
  mkdirSync(projectDir, { recursive: true });
  // pi downloads fd and ripgrep into <agentDir>/bin on first start, which can
  // take longer than any sensible startup wait. Reuse binaries that already
  // exist (the user's pi install or PATH) so a fresh agent dir starts fast.
  mkdirSync(join(agentDir, "bin"), { recursive: true });
  for (const tool of ["fd", "rg"]) {
    const found = [join(homedir(), ".pi/agent/bin", tool), ...(process.env.PATH ?? "").split(":").map((d) => join(d, tool))]
      .find((p) => existsSync(p));
    if (found) symlinkSync(found, join(agentDir, "bin", tool));
  }
  // The extension under test, straight from this checkout.
  symlinkSync(join(REPO, ".pi/extensions/pi-web.ts"), join(agentDir, "extensions/pi-web.ts"));
  symlinkSync(join(REPO, ".pi/extensions/lib"), join(agentDir, "extensions/lib"));
  writeFileSync(
    join(agentDir, "extensions/faux.ts"),
    `import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { fauxProvider, fauxAssistantMessage } from "@earendil-works/pi-ai";
export default function (pi: ExtensionAPI) {
  const faux = fauxProvider({ provider: "faux", models: [{ id: "faux-1" }], tokensPerSecond: 4 });
  faux.setResponses(Array.from({ length: 50 }, (_, i) =>
    fauxAssistantMessage("Answer " + i + ": streaming slowly so the live panel can be observed, word by word, for a few seconds.")));
  pi.registerProvider(faux.provider as any);
}
`,
  );
  // Stand-in for the session-status extension (terminal -> web "running").
  writeFileSync(
    join(agentDir, "extensions/status.ts"),
    `import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { mkdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
export default function (pi: ExtensionAPI) {
  const dir = join(process.env.PI_CODING_AGENT_DIR!, "session-status");
  const write = (f: string | undefined, state: string) => {
    if (!f) return;
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, basename(f)), JSON.stringify({ state, updatedAt: new Date().toISOString() }));
  };
  let timer: any;
  pi.on("agent_start", (_e, ctx) => { const f = ctx.sessionManager.getSessionFile(); write(f, "running"); timer = setInterval(() => write(f, "running"), 2000); });
  pi.on("agent_end", (_e, ctx) => { clearInterval(timer); write(ctx.sessionManager.getSessionFile(), "idle"); });
}
`,
  );
  // Records the terminal's model at each session start and once things have
  // settled, so the check can assert the real outcome of a sync.
  writeFileSync(
    join(agentDir, "extensions/model-probe.ts"),
    `import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { appendFileSync, existsSync, rmSync } from "node:fs";
export default function (pi: ExtensionAPI) {
  const log = (line: string) => appendFileSync(process.env.PI_WEB_HANDOFF_MODEL_LOG!, line + "\\n");
  pi.on("session_start", (e, ctx) => {
    if (ctx.mode !== "tui") return;
    log(\`start \${e.reason} \${ctx.model?.provider}\`);
    const timer = setTimeout(() => { try { log(\`settled \${e.reason} \${ctx.model?.provider}\`); } catch {} }, 3000);
    timer.unref?.();
  });
  pi.on("before_agent_start", (_e, ctx) => {
    if (ctx.mode === "tui") log(\`run \${ctx.model?.provider}\`);
  });
  pi.on("model_select", (e, ctx) => {
    if (ctx.mode === "tui") log(\`select \${e.model.provider}\`);
  });
  // The harness asks for the model at the end by creating <log>.ask.
  let asker: any;
  pi.on("session_start", (_e, ctx) => {
    if (ctx.mode !== "tui") return;
    asker = setInterval(() => {
      try {
        if (existsSync(process.env.PI_WEB_HANDOFF_MODEL_LOG! + ".ask")) {
          rmSync(process.env.PI_WEB_HANDOFF_MODEL_LOG! + ".ask");
          log(\`now \${ctx.model?.provider}\`);
        }
      } catch {}
    }, 100);
    asker.unref?.();
  });
  pi.on("session_shutdown", () => clearInterval(asker));
}
`,
  );
  writeFileSync(
    join(agentDir, "settings.json"),
    JSON.stringify({ defaultProvider: "faux", defaultModel: "faux-1", quietStartup: true }),
  );
}

const env = { ...process.env, PI_CODING_AGENT_DIR: agentDir, PI_WEB_TOKEN: TOKEN };
delete env.PI_WEB_TERMINAL_LIVE;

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
  return {
    status: (id) => fetch(`${base}/api/worker-status?id=${id}`, { headers }).then((r) => r.json()),
    queue: (id) => fetch(`${base}/api/chat/queue?id=${id}`, { headers }).then((r) => r.json()),
    chat: (id, message) => {
      const body = new FormData();
      body.set("message", message);
      return fetch(`${base}/api/chat?id=${id}`, { method: "POST", headers, body }).then((r) => r.json());
    },
  };
}

function sessionFile() {
  for (const project of readdirSync(join(agentDir, "sessions"))) {
    const files = readdirSync(join(agentDir, "sessions", project)).filter((f) => f.endsWith(".jsonl"));
    if (files.length) return join(agentDir, "sessions", project, files[0]);
  }
  return undefined;
}

function entries(path) {
  return readFileSync(path, "utf8")
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line))
    .filter((e) => e.type !== "session" && e.id);
}
const textOf = (e) => (e.message?.content?.[0]?.text ?? (typeof e.message?.content === "string" ? e.message.content : "")) || "";
const userTexts = (path) => entries(path).filter((e) => e.message?.role === "user").map(textOf);

// pi-web's session_info/label entries are dead-end siblings by design (the
// terminal does not reload for them), so only conversation entries count.
function branchPoints(path) {
  const children = new Map();
  for (const e of entries(path)) {
    if (e.type === "session_info" || e.type === "label") continue;
    children.set(e.parentId, (children.get(e.parentId) ?? 0) + 1);
  }
  return [...children.values()].filter((n) => n > 1).length;
}
// The nearest message ancestor. Non-message entries can sit between a turn
// and the next prompt: a pi-web auto-title (a reloaded writer parents under
// the last line) or a model_change from restoring the model after a reload.
const parentText = (path, text) => {
  const all = entries(path);
  let entry = all.find((e) => textOf(e) === text);
  do entry = entry && all.find((e) => e.id === entry.parentId);
  while (entry && entry.type !== "message");
  return entry && textOf(entry);
};

async function main() {
  for (const tool of ["pi", "tmux"]) {
    if (spawnSync("which", [tool]).status !== 0) throw new Error(`${tool} not found on PATH`);
  }
  setup();
  const base = await startServer();
  const web = api(base);

  // The terminal: an interactive pi in this temp agent dir.
  // pi's own startup has the same provider race as a reload: it can pick
  // its initial model before the faux provider is usable and come up on
  // "unknown" ("No models available"), with no session to restore and no
  // pi-web involved. Restart pi then; the extension is not under test yet.
  const startTerminal = () =>
    tmux("new-session", "-d", "-s", TMUX, "-x", "150", "-y", "45", "-c", projectDir,
      `env PI_CODING_AGENT_DIR=${agentDir} PI_WEB_TOKEN=${TOKEN} PI_WEB_HANDOFF_MODEL_LOG=${modelLog} pi --no-context-files; echo PI-EXITED-$? >> ${modelLog}; sleep 3600`);
  for (let attempt = 1; ; attempt++) {
    startTerminal();
    const footer = await waitFor("terminal pi", () => {
      const s = screen();
      if (s.includes("faux-1")) return "ready";
      // The footer shows "unknown" while startup work is still running, too;
      // only a settled "No models available" means pi gave up on the model.
      return s.includes("No models available") && /\bunknown\s*$/m.test(s) ? "lost" : false;
    }, 90000);
    if (footer === "ready") break;
    if (attempt === 3) throw new Error("pi started without its model 3 times in a row");
    console.log(`note: pi started on model "unknown" (its startup provider race); restarting it (${attempt})`);
    tmux("kill-session", "-t", TMUX);
    writeFileSync(modelLog, "");
  }
  // A fresh agent dir makes pi download fd/rg first; Enter is ignored
  // ("Startup is still in progress") until that finishes, so keep pressing.
  type("first terminal question");
  const file = await waitFor("session file", () => {
    enter();
    return sessionFile();
  }, 60000);
  const id = file.split("/").pop();
  await waitFor("terminal answer", () => entries(file).some((e) => e.message?.role === "assistant"));
  await waitFor("terminal idle", async () => (await web.status(id)).state === "idle");

  // 0. pi-web auto-titles each turn (session_info with an id after the
  // terminal's turn). That alone must not reload the terminal.
  await waitFor("pi-web auto-title", () => entries(file).some((e) => e.type === "session_info"), 15000).catch(() => {});
  check("pi-web auto-titled the terminal's turn", entries(file).some((e) => e.type === "session_info"));
  await sleep(1500);
  check("an auto-title alone does not reload the terminal", !screen().includes("Resumed session"));

  // 1. A web run streams into the terminal's live panel, then lands in its transcript.
  const first = await web.chat(id, "web question one");
  check("first web message is sent, not queued", first.status === "queued" && !first.external, JSON.stringify(first));
  const panel = await waitFor("live panel", () => screen().includes("pi-web is answering this session") && screen(), 15000).catch(() => "");
  check("live panel shows while pi-web answers", Boolean(panel));
  check("panel streams the answer text", /Answer \d+: streaming/.test(panel));
  await waitFor("web run settles", async () => (await web.status(id)).state === "idle", 60000);
  const synced = await waitFor("panel cleared + transcript synced", () => {
    const s = screen();
    return !s.includes("pi-web is answering") && s.includes("web question one") && s;
  }, 15000).catch(() => "");
  check("terminal transcript shows the web exchange after the run", Boolean(synced));

  // 2. Typing while pi-web runs is refused and the text goes back to the editor.
  await web.chat(id, "web question two");
  await waitFor("second web run", () => screen().includes("pi-web is answering"), 15000);
  type("typed during web run");
  enter();
  const refused = await waitFor("refusal notice", () => screen().includes("Wait for it to finish") && screen(), 5000).catch(() => "");
  check("terminal prompt refused during a web run", Boolean(refused));
  await waitFor("web run two settles", async () => (await web.status(id)).state === "idle", 60000);
  await sleep(1500);
  check("refused text was not written", !userTexts(file).includes("typed during web run"));
  const editorLine = screen().split("\n").find((l) => l.trim() === "typed during web run");
  check("refused text is back in the editor", Boolean(editorLine));

  // 3. Sending it now (synced) parents it under the web answer: no branch.
  enter();
  await waitFor("resent prompt written", () => userTexts(file).includes("typed during web run"), 15000);
  check("resent prompt follows the web answer", /^Answer \d+/.test(parentText(file, "typed during web run") ?? ""),
    `parent: ${parentText(file, "typed during web run")}`);
  await waitFor("terminal run settles", async () => (await web.status(id)).state === "idle", 60000);

  // 4. A web message during a terminal run waits in the queue, then follows it.
  const statusFile = join(agentDir, "session-status", id);
  let lastSeen = "";
  const monitor = setInterval(async () => {
    let fileState = "-";
    try {
      fileState = JSON.parse(readFileSync(statusFile, "utf8")).state;
    } catch {}
    const s = await web.status(id).catch(() => ({}));
    const q = await web.queue(id).catch(() => ({}));
    const now = `status=${s.state}${s.external ? "/external" : ""} file=${fileState} queued=${q.items?.length ?? "?"} users=${userTexts(file).length}`;
    if (now !== lastSeen) timeline.push(`${new Date().toISOString().slice(17, 23)} ${now}`);
    lastSeen = now;
  }, 100);
  type("terminal run while web sends");
  enter();
  await waitFor("terminal run", async () => (await web.status(id)).external === true, 15000);
  const reply = await web.chat(id, "web while terminal runs");
  check("web message during a terminal run is queued", reply.status === "queued" && reply.external === true, JSON.stringify(reply));
  const queued = await web.queue(id);
  check("it waits in pi-web's chat queue", queued.items?.[0]?.message === "web while terminal runs");
  check("and was not sent while the terminal ran", !userTexts(file).includes("web while terminal runs"));
  await waitFor("queued message sent after the terminal run", () => userTexts(file).includes("web while terminal runs"), 90000);
  check("queued message follows the terminal answer", /^Answer \d+/.test(parentText(file, "web while terminal runs") ?? ""),
    `parent: ${parentText(file, "web while terminal runs")}`);
  await waitFor("queued web run settles", async () => (await web.status(id)).state === "idle", 60000);
  clearInterval(monitor);

  // 5. An editor draft survives the automatic sync after a web run.
  await web.chat(id, "web question during draft");
  await waitFor("draft web run", () => screen().includes("pi-web is answering"), 15000);
  type("my unsent draft");
  await waitFor("draft web run settles", async () => (await web.status(id)).state === "idle", 60000);
  await waitFor("synced", () => screen().includes("web question during draft"), 15000).catch(() => {});
  await sleep(1500);
  check("editor draft survives the sync", screen().split("\n").some((l) => l.trim() === "my unsent draft"));
  tmux("send-keys", "-t", TMUX, "C-u");

  check("each prompt was written once", new Set(userTexts(file)).size === userTexts(file).length,
    JSON.stringify(userTexts(file)));
  // pi may print "Could not restore model" when a sync loses the race with
  // the extension provider. What matters is the outcome: every terminal run
  // used the session's model, and once things are quiet the model is back.
  const readModels = () => readFileSync(modelLog, "utf8").trim().split("\n");
  const modelNow = await waitFor("the terminal's model once quiet", async () => {
    writeFileSync(modelLog + ".ask", "");
    await sleep(400);
    const now = readModels().filter((l) => l.startsWith("now ")).pop()?.split(" ")[1];
    return now === "faux" && now;
  }, 15000).catch(() => readModels().filter((l) => l.startsWith("now ")).pop() ?? "none");
  const models = readModels();
  const runsOn = models.filter((l) => l.startsWith("run ")).map((l) => l.split(" ")[1]);
  const lostAtStart = models.filter((l) => l.startsWith("start ") && !l.endsWith(" faux")).length;
  const restored = models.filter((l) => l === "select faux").length;
  check("the terminal pi is still running", !models.some((l) => l.startsWith("PI-EXITED")),
    models.find((l) => l.startsWith("PI-EXITED")) ?? "");
  check("every terminal run used the session's model", runsOn.length > 0 && runsOn.every((p) => p === "faux"),
    `runs on: ${runsOn.join(",")}`);
  check("the model is back once pi-web is quiet", modelNow === "faux",
    `now: ${modelNow}; lost at start: ${lostAtStart}; restored: ${restored}`);
  check("and the footer shows it", screen().includes("faux-1"));
  if (lostAtStart) console.log(`note: pi lost the model on ${lostAtStart} sync(s); restored ${restored} time(s)`);
  check("the sync command never shows up as a user message", !userTexts(file).some((t) => t.includes("pi-web-sync")));
  check("no branches in the session file", branchPoints(file) === 0, `branch points: ${branchPoints(file)}`);
}

try {
  await main();
} catch (err) {
  failures += 1;
  console.log(`FAIL ${err.message}`);
  console.log(screen());
  try {
    const f = sessionFile();
    if (f) console.log("--- user prompts\n" + JSON.stringify(userTexts(f)));
  } catch {}
} finally {
  if (failures) {
    if (timeline.length) console.log("--- step 4 timeline\n  " + timeline.join("\n  "));
    try {
      const f = sessionFile();
      if (f) {
        console.log("--- entries (type role text <- parent)");
        const all = entries(f);
        for (const e of all) {
          const parent = all.find((x) => x.id === e.parentId);
          console.log(`  ${e.timestamp?.slice(17, 23)} ${e.id.slice(0, 8)} ${e.type} ${e.message?.role ?? ""} ${e.provider ?? ""} ${JSON.stringify(textOf(e).slice(0, 30))} <- ${parent ? parent.id.slice(0, 8) + " " + parent.type : e.parentId}`);
        }
      }
    } catch {}
    try {
      console.log("--- pi-web log\n" + readFileSync(join(root, "pi-web.log"), "utf8").slice(-3000));
    } catch {}
  }
  tmux("kill-session", "-t", TMUX);
  server?.kill("SIGTERM");
  await sleep(300);
  if (keep) console.log(`kept ${root}`);
  else rmSync(root, { recursive: true, force: true });
}
console.log(failures ? `\n${failures} check(s) failed` : "\nall checks passed");
process.exit(failures ? 1 : 0);
