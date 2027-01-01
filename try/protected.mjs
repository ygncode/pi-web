// Which program macOS holds responsible for what a kept session and terminal do, and whether they may read Documents.
import fs from "node:fs"; import http from "node:http"; import os from "node:os"; import { execFileSync } from "node:child_process";
if (process.env.GITHUB_ACTIONS !== "true" || process.platform !== "darwin") { console.log("only on a macOS runner of GitHub"); process.exit(2); }
const T = process.argv[2], L = "com.kbw-protected", G = `gui/${process.getuid()}`, PORT = 31997, B = `http://127.0.0.1:${PORT}`, DOC = `${os.homedir()}/Documents/kbw-trial`, DB = `${os.homedir()}/Library/Application Support/com.apple.TCC/TCC.db`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now(), log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, ...a);
const sh = (c) => execFileSync("bash", ["-c", c], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim(), soft = (c) => { try { return sh(c); } catch (e) { return `(${String(e.stderr || e.message).trim().slice(0, 200)})`; } };
async function until(what, f, limit = 30_000) { for (const end = Date.now() + limit; Date.now() < end; await sleep(200)) { try { const v = await f(); if (v) return v; } catch {} } throw new Error("not reached: " + what); }
fs.writeFileSync(`${T}/resp.py`, "import ctypes,sys\nf=ctypes.CDLL(None).responsibility_get_pid_responsible_for_pid\nprint(f(int(sys.argv[1])))\n");
// A command that says how reading the folder went. A dialog that nobody answers would hold it, so 12 seconds.
fs.writeFileSync(`${T}/probe.sh`, `#!/bin/bash\nout=$(/usr/bin/perl -e 'alarm 12; exec @ARGV' /bin/ls '${DOC}' 2>&1); c=$?\necho "pid $$ ls exit $c: $out" > "$1.new"; mv "$1.new" "$1"\n`, { mode: 0o755 });
http.createServer((req, res) => { let body = ""; req.on("data", (d) => (body += d)); req.on("end", () => { const last = JSON.parse(body).messages.at(-1), asked = typeof last.content === "string" ? last.content : (last.content ?? []).map((c) => c.text ?? "").join(" "), m = /probe (\S+) (\d+)/.exec(asked);
  res.writeHead(200, { "Content-Type": "text/event-stream" }); const chunk = (delta, finish = null) => res.write(`data: ${JSON.stringify({ id: "x", object: "chat.completion.chunk", created: 1, model: "slow", choices: [{ index: 0, delta, finish_reason: finish }] })}\n\n`); chunk({ role: "assistant", content: "" });
  if (last.role === "user" && m) { chunk({ tool_calls: [{ index: 0, id: "c" + Date.now(), type: "function", function: { name: "bash", arguments: JSON.stringify({ command: `${T}/probe.sh ${m[1]}-1; sleep ${m[2]}; ${T}/probe.sh ${m[1]}-2; sleep 1` }) } }] }); chunk({}, "tool_calls"); } else { chunk({ content: "done" }); chunk({}, "stop"); } res.end("data: [DONE]\n\n"); }); }).listen(9901, "127.0.0.1");
const name = (p) => soft(`ps -ww -o command= -p ${p}`).replaceAll(T, "T").slice(0, 110), resp = (p) => { const r = soft(`/usr/bin/python3 ${T}/resp.py ${p}`); return `${r} = ${r === String(p) ? "itself" : name(r)}`; };
const pid = () => /"PID" = (\d+);/.exec(soft(`launchctl list ${L}`))?.[1] ?? "";
let n = 0;
async function round(program, granted) {
  const R = `${T}/r${++n}`, A = `${R}/agent`, P = `${R}/pi-web`, PL = `${R}/${L}.plist`, D = `${DOC}/s${n}`; fs.mkdirSync(`${A}/sessions/--p--`, { recursive: true }); fs.mkdirSync(D, { recursive: true }); fs.copyFileSync(`${T}/${program}`, P); fs.chmodSync(P, 0o755);
  log(`=== ${program}, ${granted ? "the program may read Documents" : "nobody was asked yet"}`);
  if (granted) log("grant:", soft(`sqlite3 '${DB}' "insert or replace into access(service,client,client_type,auth_value,auth_reason,auth_version) values('kTCCServiceSystemPolicyDocumentsFolder','${P}',1,2,2,1)" && killall tccd; echo set`));
  fs.writeFileSync(`${A}/models.json`, JSON.stringify({ providers: { local: { baseUrl: "http://127.0.0.1:9901/v1", api: "openai-completions", apiKey: "x", models: [{ id: "slow" }] } } })); fs.writeFileSync(`${A}/settings.json`, '{"defaultProvider":"local","defaultModel":"slow","defaultProjectTrust":"always"}');
  const env = { PATH: `${process.env.PATH}`, PI_CODING_AGENT_DIR: A, PI_OFFLINE: "1", SHELL: "/bin/bash" };
  fs.writeFileSync(PL, `<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict><key>Label</key><string>${L}</string><key>ProgramArguments</key><array>${[P, "-host", "127.0.0.1", "-p", PORT].map((a) => `<string>${a}</string>`).join("")}</array><key>EnvironmentVariables</key><dict>${Object.entries(env).map(([k, v]) => `<key>${k}</key><string>${v}</string>`).join("")}</dict><key>RunAtLoad</key><true/><key>KeepAlive</key><true/><key>StandardErrorPath</key><string>${R}/log</string></dict></plist>`);
  const id = `019e0000-0000-7000-8000-0000000000${String(n).padStart(2, "0")}`; fs.writeFileSync(`${A}/sessions/--p--/${id}.jsonl`, JSON.stringify({ type: "session", version: 3, id, timestamp: new Date().toISOString(), cwd: D }) + "\n");
  const H = { Origin: B, "Content-Type": "application/json" }, up = () => until("pi-web", async () => pid() && (await fetch(B + "/api/terminals")).ok, 40_000);
  const ask = async (at, wait) => { const f = new FormData(); f.append("message", `probe ${R}/${at} ${wait}`); const r = await fetch(`${B}/api/chat?id=${id}.jsonl`, { method: "POST", headers: { Origin: B }, body: f }); if (!r.ok) throw new Error(await r.text()); }, got = (f, ms = 40_000) => until(f, () => fs.existsSync(f) && fs.readFileSync(f, "utf8").trim(), ms).catch(() => "no answer");
  const type = async (tid, s) => { const w = new WebSocket(`${B.replace("http", "ws")}/api/terminals/socket?id=${tid}&viewer=v${Date.now()}&cols=80&rows=24`, { headers: { Origin: B } }); await new Promise((r, no) => { w.onopen = r; w.onerror = no; }); w.send(new TextEncoder().encode(s)); await sleep(800); w.close(); };
  try { sh(`launchctl bootstrap ${G} ${PL}`); await up(); const first = pid(); log("pi-web", first, "responsible:", resp(first));
    const t = await (await fetch(B + "/api/terminals", { method: "POST", headers: H, body: JSON.stringify({ sessionId: id + ".jsonl", cols: 80, rows: 24 }) })).json(); if (!t.id) throw new Error(JSON.stringify(t)); await type(t.id, `echo $$ > ${R}/shell; ${T}/probe.sh ${R}/term-before\r`); await ask("tool", 35);
    log("terminal before a restart:", await got(`${R}/term-before`)); log("tool before a restart:", await got(`${R}/tool-1`)); const shell = soft(`cat ${R}/shell`), keepers = soft(`pgrep -a -f ' keep .*[.]sock ${A}$'`).split("\n").filter((x) => /^\d+$/.test(x));
    for (const k of keepers) log("keeper", k, name(k).replace(/keep .*/, "keep …"), "responsible:", resp(k)); log("shell", shell, "responsible:", resp(shell));
    sh(`launchctl kickstart -k ${G}/${L}`); await until("another", () => pid() && pid() !== first, 40_000); await up(); log("--- restarted as", pid()); for (const k of keepers) log("keeper", k, "responsible:", resp(k));
    if (keepers.length) { log("shell", shell, "responsible:", resp(shell)); await type(t.id, `${T}/probe.sh ${R}/term-after\r`); log("the same terminal after a restart:", await got(`${R}/term-after`)); log("the same tool after a restart:", await got(`${R}/tool-2`, 70_000)); }
    await until("idle", async () => (await (await fetch(`${B}/api/worker-status?id=${id}.jsonl`)).json()).state === "idle", 60_000).catch(() => {}); await ask("new", 1); log("a new message after a restart:", await got(`${R}/new-1`));
  } catch (e) { log("FAILED", e.stack?.slice(0, 600)); }
  soft(`launchctl bootout ${G}/${L}`); await sleep(1500); soft(`pkill -a -f ' keep .*[.]sock ${A}$'`); await sleep(2500);
  log("privacy entries:", soft(`sqlite3 '${DB}' "select client,auth_value,auth_reason from access where service='kTCCServiceSystemPolicyDocumentsFolder'"`).replaceAll(T, "T").replaceAll("\n", " ; ")); log("log:", soft(`tail -6 ${R}/log`).replaceAll(T, "T"));
}
fs.mkdirSync(DOC, { recursive: true }); fs.writeFileSync(`${DOC}/a-file`, "x");
for (const granted of [true, false]) for (const program of ["pi-web-without", "pi-web"]) await round(program, granted);
log(soft(`log show --last 12m --style compact --predicate 'process == "tccd" AND eventMessage CONTAINS "DocumentsFolder"' 2>/dev/null | grep -i kbw | cut -c1-420 | tail -25`)); process.exit(0);
