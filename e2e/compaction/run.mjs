#!/usr/bin/env node
// Check context compaction (docs/sequence-flows/compaction.md) against the
// real pi, so the stub in e2e/lib/stub-pi cannot drift into fiction.
//
// Runs the built ./pi-web on a free port with a throwaway agent dir and its
// own token, real `pi --mode rpc` workers spawned by it, and answers from
// pi-ai's faux provider: no API keys, no network. Everything goes over
// pi-web's HTTP API; the session file pi writes is what gets checked.
//
// Never touches ~/.pi, the user's pi-web service, or real sessions.
//
//   make build && node e2e/compaction/run.mjs   # --keep leaves the temp dir
//
// Needs: pi (>= 0.85 for the cancel check) on PATH. Not part of make check.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { homedir, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const BINARY = join(REPO, "pi-web");
const TOKEN = "compaction-e2e";
const keep = process.argv.includes("--keep");

const root = mkdtempSync(join(tmpdir(), "pi-web-compaction-"));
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
  // Slow enough (a few seconds per answer or summary) that requests can be
  // made while a run or a compaction is in flight.
  writeFileSync(
    join(agentDir, "extensions/faux.ts"),
    `import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { fauxProvider, fauxAssistantMessage } from "@earendil-works/pi-ai";
export default function (pi: ExtensionAPI) {
  const faux = fauxProvider({ provider: "faux", models: [{ id: "faux-1" }], tokensPerSecond: 14 });
  faux.setResponses(Array.from({ length: 120 }, (_, i) =>
    fauxAssistantMessage("Answer " + i + ": " + "lorem ipsum dolor sit amet consectetur ".repeat(6))));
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
      // Only compactions this script asks for; and keep so little that a
      // two-turn session already has something to summarise.
      compaction: { enabled: false, keepRecentTokens: 20 },
    }),
  );
}

const env = { ...process.env, PI_CODING_AGENT_DIR: agentDir, PI_WEB_TOKEN: TOKEN };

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
  const url = (path, id) => `${base}${path}?id=${encodeURIComponent(id)}`;
  const json = async (res) => ({ http: res.status, ...(await res.json().catch(() => ({}))) });
  return {
    newSession: () =>
      fetch(`${base}/api/new-session`, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ path: projectDir }),
      }).then(json),
    status: (id) => fetch(url("/api/worker-status", id), { headers }).then(json),
    queue: (id) => fetch(url("/api/chat/queue", id), { headers }).then(json),
    setModel: (id) =>
      fetch(url("/api/set-model", id), {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ provider: "faux", modelId: "faux-1" }),
      }).then(json),
    chat: (id, message) => {
      const body = new FormData();
      body.set("message", message);
      return fetch(url("/api/chat", id), { method: "POST", headers, body }).then(json);
    },
    compact: (id, customInstructions) =>
      fetch(url("/api/compact", id), {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ customInstructions }),
      }).then(json),
    cancel: (id) => fetch(url("/api/chat/cancel", id), { method: "POST", headers }).then(json),
  };
}

function sessionPath(id) {
  const found = spawnSync("find", [join(agentDir, "sessions"), "-name", id], { encoding: "utf8" }).stdout.trim();
  return found.split("\n")[0];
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
const compactions = (path) => entries(path).filter((e) => e.type === "compaction");
const indexOfUser = (path, text) => entries(path).findIndex((e) => e.message?.role === "user" && textOf(e) === text);

// pi-web's session_info/label entries are dead-end siblings by design, so
// only conversation entries count.
function branchPoints(path) {
  const children = new Map();
  for (const e of entries(path)) {
    if (e.type === "session_info" || e.type === "label") continue;
    children.set(e.parentId, (children.get(e.parentId) ?? 0) + 1);
  }
  return [...children.values()].filter((n) => n > 1).length;
}

async function main() {
  if (spawnSync("which", ["pi"]).status !== 0) throw new Error("pi not found on PATH");
  const piVersion = spawnSync("pi", ["--version"], { encoding: "utf8" }).stdout.trim();
  console.log(`pi ${piVersion}`);
  setup();
  const web = api(await startServer());

  const idle = (id, timeoutMs = 90000) =>
    waitFor("the session to be idle", async () => (await web.status(id)).state === "idle", timeoutMs);
  const compacting = (id) =>
    waitFor("the compaction to reach pi", async () => (await web.status(id)).compaction?.state === "running", 30000);
  const outcome = (id, finishedAfter, timeoutMs = 120000) =>
    waitFor("the compaction to end", async () => {
      const s = await web.status(id);
      return s.compaction && s.compaction.state !== "running" && s.compaction.finishedAt > finishedAfter && s;
    }, timeoutMs);
  const ask = async (id, file, message) => {
    const before = entries(file).filter((e) => e.message?.role === "assistant").length;
    const sent = await web.chat(id, message);
    if (sent.http !== 202) throw new Error(`chat ${message}: ${JSON.stringify(sent)}`);
    await waitFor(`an answer to "${message}"`, () => entries(file).filter((e) => e.message?.role === "assistant").length > before);
    await idle(id);
  };
  // A new session's worker starts in the background, and pi can come up
  // before the extension's provider is usable (see file_sync.go).
  const start = async () => {
    const created = await web.newSession();
    if (!created.id) throw new Error(`new session: ${JSON.stringify(created)}`);
    await waitFor("the worker on the faux model", async () => {
      const s = await web.status(created.id);
      if (s.modelProvider === "faux") return true;
      if (s.state === "idle") await web.setModel(created.id);
      return false;
    }, 60000);
    return { id: created.id, file: sessionPath(created.id) };
  };

  // 1. Nothing to compact: an empty session.
  const empty = await start();
  let t = Date.now();
  let res = await web.compact(empty.id, "");
  check("an empty session accepts the request", res.http === 202 && res.status === "compacting", JSON.stringify(res));
  let ended = await outcome(empty.id, t - 1);
  check('pi\'s "Nothing to compact" is classified', ended.compaction.state === "failed" && ended.compaction.kind === "nothing_to_compact", JSON.stringify(ended.compaction));
  check("the worker is still healthy after a failed compaction", ended.state === "idle" && !ended.error, JSON.stringify(ended));

  // 2. A session with something to compact.
  const { id, file } = await start();
  await ask(id, file, "first question");
  await ask(id, file, "second question");
  check("no compaction entry yet", compactions(file).length === 0);

  // 3. "/compact" typed as a chat message compacts; the model never sees it.
  t = Date.now();
  res = await web.chat(id, "/compact keep the lorem");
  check('"/compact …" sent to /api/chat starts a compaction', res.http === 202 && res.status === "compacting", JSON.stringify(res));
  await compacting(id);
  const during = await web.status(id);
  check("the session reports running while pi compacts", during.state === "running" && during.compaction?.reason === "manual", JSON.stringify(during));

  // 4. A second request mid-compaction is refused; pi would cancel the first.
  res = await web.compact(id, "");
  check("a second compaction is refused while one runs", res.http === 409 && res.reason === "compacting", JSON.stringify(res));

  // 5. A message sent mid-compaction waits, and is delivered once afterwards.
  res = await web.chat(id, "sent during compaction");
  check("a message during a compaction is queued", res.http === 202 && res.status === "queued" && res.compacting === true, JSON.stringify(res));
  check("pi has not been given it yet", !userTexts(file).includes("sent during compaction"));

  ended = await outcome(id, t - 1);
  check("the compaction succeeded", ended.compaction.state === "done", JSON.stringify(ended.compaction));
  check("exactly one compaction entry (the second request did not restart it)", compactions(file).length === 1, `${compactions(file).length}`);
  const [entry] = compactions(file);
  check(
    "the entry has pi's fields",
    entry && typeof entry.summary === "string" && entry.summary.length > 0 && entry.firstKeptEntryId && entry.tokensBefore > 0 && entry.parentId,
    JSON.stringify({ ...entry, summary: undefined, systemMessage: undefined }),
  );
  check("pi does not store its estimate in the file", entry && !("estimatedTokensAfter" in entry));
  check(
    "pi-web reports pi's estimate for exactly that entry",
    ended.lastCompacted?.estimatedTokensAfter > 0 &&
      ended.lastCompacted.firstKeptEntryId === entry?.firstKeptEntryId &&
      ended.lastCompacted.tokensBefore === entry?.tokensBefore,
    JSON.stringify(ended.lastCompacted),
  );
  check('"/compact" never reached the model', !userTexts(file).some((text) => text.includes("/compact")), JSON.stringify(userTexts(file)));

  await waitFor("the queued message to be sent", () => userTexts(file).includes("sent during compaction"));
  await idle(id);
  check("the queued message was delivered exactly once", userTexts(file).filter((text) => text === "sent during compaction").length === 1, JSON.stringify(userTexts(file)));
  check("and after the compaction", indexOfUser(file, "sent during compaction") > entries(file).findIndex((e) => e.type === "compaction"));
  check("the queue is empty", (await web.queue(id)).items?.length === 0);

  // 6. Compaction is refused during a run (pi would abort the run).
  res = await web.chat(id, "a question that runs for a while");
  await waitFor("the run", async () => (await web.status(id)).state === "running", 15000);
  res = await web.compact(id, "");
  check("a compaction is refused during a response", res.http === 409 && res.reason === "running", JSON.stringify(res));
  res = await web.chat(id, "/compact");
  check('and so is a typed "/compact"', res.http === 409 && res.reason === "running", JSON.stringify(res));
  await idle(id);
  check("the response was not aborted", entries(file).filter((e) => e.message?.role === "assistant").at(-1)?.message?.stopReason !== "aborted");

  // 7. Cancel.
  const before = compactions(file).length;
  t = Date.now();
  res = await web.compact(id, "");
  check("a further compaction is accepted", res.http === 202, JSON.stringify(res));
  await compacting(id);
  await sleep(500);
  res = await web.cancel(id);
  if (res.http === 409 && res.compacting) {
    console.log(`note: this pi (${piVersion}) cannot cancel a compaction; pi-web said so: ${res.error}`);
    ended = await outcome(id, t - 1);
    check("the compaction then finished on its own", ended.compaction.state === "done", JSON.stringify(ended.compaction));
  } else {
    check("cancel is accepted", res.http === 200 && res.status === "cancelled", JSON.stringify(res));
    ended = await outcome(id, t - 1, 30000);
    check("the compaction ended cancelled", ended.compaction.state === "cancelled", JSON.stringify(ended.compaction));
    check("and wrote no entry", compactions(file).length === before, `${compactions(file).length} vs ${before}`);
    check("the earlier estimate is still reported", ended.lastCompacted?.estimatedTokensAfter > 0, JSON.stringify(ended.lastCompacted));
  }
  await idle(id);

  // 8. Compact, then at once again: "Already compacted".
  if (compactions(file).length === before) {
    t = Date.now();
    await web.compact(id, "");
    ended = await outcome(id, t - 1);
    check("compacting again succeeds", ended.compaction.state === "done" && compactions(file).length === before + 1, JSON.stringify(ended.compaction));
  }
  t = Date.now();
  await web.compact(id, "");
  ended = await outcome(id, t - 1);
  check('pi\'s "Already compacted" is classified', ended.compaction.state === "failed" && ended.compaction.kind === "already_compacted", JSON.stringify(ended.compaction));

  // 9. Still a working session, and one line of history.
  await ask(id, file, "a question after all that");
  check("the session still answers", userTexts(file).at(-1) === "a question after all that");
  check("each prompt was written once", new Set(userTexts(file)).size === userTexts(file).length, JSON.stringify(userTexts(file)));
  check("no branches in the session file", branchPoints(file) === 0, `branch points: ${branchPoints(file)}`);
}

try {
  await main();
} catch (err) {
  failures += 1;
  console.log(`FAIL ${err.message}`);
} finally {
  if (failures) {
    try {
      console.log("--- pi-web log\n" + readFileSync(join(root, "pi-web.log"), "utf8").slice(-3000));
    } catch {}
  }
  server?.kill("SIGTERM");
  await sleep(300);
  if (keep) console.log(`kept ${root}`);
  else rmSync(root, { recursive: true, force: true });
}
console.log(failures ? `\n${failures} check(s) failed` : "\nall checks passed");
process.exit(failures ? 1 : 0);
