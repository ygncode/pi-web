#!/usr/bin/env node
// Update machines that run real pi-web releases from this checkout's pi-web, in
// a real browser and with pi-web-ctl. The Playwright suite cannot do this: its
// one binary has one version. See docs/dev/e2e-testing.md.
//
//   node e2e/machine-update/run.mjs [--shots DIR] [--keep]
//
// Linux only. Needs go, gh, openssl, `make build` before (for web/dist) and the
// Playwright browsers. Downloads releases into e2e/.tmp/releases.
//
// Nothing real is installed or restarted. Every server gets its own HOME, agent
// dir and PATH, on which `pi install` copies a binary and `systemctl` asks this
// script. The release registry is a local server behind HTTPS_PROXY.
import { spawn, spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { connect, createServer as createTCPServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { createServer as createTLSServer } from "node:https";
import { fileURLToPath } from "node:url";
import { chromium, devices } from "@playwright/test";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const RELEASES = join(REPO, "e2e/.tmp/releases");
const STUB_PI = join(REPO, "e2e/lib/stub-pi/pi");
const CTL = join(REPO, ".pi/skills/pi-web/scripts/pi_web.py");
const HUB = "v0.0.1-beta.990"; // this checkout, before the update
const NEW = "v0.0.1-beta.991"; // and after it
const keep = process.argv.includes("--keep");
const shots = process.argv.includes("--shots") ? resolve(process.argv[process.argv.indexOf("--shots") + 1]) : "";

const root = mkdtempSync(join(tmpdir(), "pi-web-update-"));
const servers = new Map();
let failures = 0;

function check(name, ok, detail = "") {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${!ok && detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(what, fn, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const value = await fn();
    if (value) return value;
    await sleep(150);
  }
  throw new Error(`timed out waiting for ${what}`);
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { encoding: "utf8", ...options });
  if (result.status !== 0) throw new Error(`${command} ${args.join(" ")}: ${result.stderr || result.error}`);
  return result.stdout;
}

const listen = (server) => new Promise((ok) => server.listen(0, "127.0.0.1", () => ok(server.address().port)));

async function freePort() {
  const probe = createTCPServer();
  const port = await listen(probe);
  await new Promise((ok) => probe.close(ok));
  return port;
}

function release(tag) {
  const dir = join(RELEASES, tag);
  const binary = join(dir, "pi-web-linux-amd64");
  if (!existsSync(binary)) {
    mkdirSync(dir, { recursive: true });
    run("gh", ["release", "download", tag, "-R", "ygncode/pi-web", "-p", "pi-web-linux-amd64", "-D", dir]);
  }
  chmodSync(binary, 0o755);
  if (run(binary, ["-version"]).trim() !== tag) throw new Error(`${binary} is not ${tag}`);
  return binary;
}

function buildAs(version) {
  const binary = join(root, `pi-web-${version}`);
  run("go", ["build", `-ldflags=-X main.version=${version}`, "-o", binary, "./cmd/pi-web"], { cwd: REPO });
  return binary;
}

/** registry.npmjs.org and api.github.com, reached through a CONNECT proxy. */
async function startRegistry() {
  const [key, cert] = [join(root, "key.pem"), join(root, "cert.pem")];
  run("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=registry",
    "-addext", "subjectAltName=DNS:registry.npmjs.org,DNS:api.github.com", "-keyout", key, "-out", cert]);
  const registry = createTLSServer({ key: readFileSync(key), cert: readFileSync(cert) }, (req, res) => {
    res.end(JSON.stringify(req.headers.host.startsWith("registry")
      ? { "dist-tags": { beta: NEW.slice(1) } }
      : { body: "- Something new", html_url: "https://example.com" }));
  });
  const registryPort = await listen(registry);
  const proxy = createServer((_, res) => res.writeHead(502).end());
  proxy.on("connect", (_, client, head) => {
    const upstream = connect(registryPort, "127.0.0.1", () => {
      client.write("HTTP/1.1 200 OK\r\n\r\n");
      upstream.write(head);
      upstream.pipe(client).pipe(upstream);
    });
    for (const socket of [client, upstream]) socket.on("error", () => socket.destroy());
  });
  return { env: { HTTPS_PROXY: `http://127.0.0.1:${await listen(proxy)}`, SSL_CERT_FILE: cert }, close: () => (proxy.close(), registry.close()) };
}

/** One computer with pi-web on it. `service` is whether systemd runs it. */
class Computer {
  constructor(name, binary, newBinary, env, { service = true } = {}) {
    Object.assign(this, { name, service, newBinary, token: `${name}-token` });
    this.dir = join(root, name);
    this.agentDir = join(this.dir, "agent");
    this.binary = join(this.dir, "pi-web");
    this.systemctlCalls = join(this.dir, "systemctl.log");
    const bin = join(this.dir, "bin");
    mkdirSync(join(this.agentDir, "sessions"), { recursive: true });
    mkdirSync(join(this.dir, "project"));
    mkdirSync(bin);
    copyFileSync(binary, this.binary);
    // Nothing here has npm's proof of where it was built. With a command of the
    // user's own, pi-web updates through `pi install`, which is a stand-in below.
    writeFileSync(join(this.agentDir, "settings.json"), '{"npmCommand":["env","npm"]}');
    writeFileSync(join(bin, "pi"), `#!/bin/sh
if [ "$1" = install ]; then
  [ "$PI_WEB_INPLACE_UPDATE" = 1 ] || exit 3
  mkdir -p "${this.agentDir}/npm/node_modules/@ygncode/pi-web"
  echo '{"version":"${NEW.slice(1)}"}' > "${this.agentDir}/npm/node_modules/@ygncode/pi-web/package.json"
  cp "${newBinary}" "${this.binary}.new" && mv -f "${this.binary}.new" "${this.binary}"
  exit
fi
exec "${process.execPath}" "${STUB_PI}" "$@"
`);
    writeFileSync(join(bin, "systemctl"), `#!/bin/sh
echo "$*" >> "${this.systemctlCalls}"
[ -f "${this.dir}/main-pid" ] || exit 5
case "$*" in *MainPID*) cat "${this.dir}/main-pid" ;; esac
`);
    for (const tool of ["pi", "systemctl"]) chmodSync(join(bin, tool), 0o755);
    this.env = {
      PATH: `${bin}:/usr/bin:/bin`, HOME: this.dir, PI_WEB_INSTALL_DIR: this.dir, PI_CODING_AGENT_DIR: this.agentDir,
      PI_WEB_TOKEN: this.token, PI_WEB_MACHINES_ALLOW_LOOPBACK: "1", STUB_PI_MODELS: "1", ...env,
    };
    servers.set(name, this);
  }

  async start() {
    this.port ||= await freePort();
    this.url = `http://127.0.0.1:${this.port}`;
    const log = openSync(join(this.dir, "pi-web.log"), "a");
    // -host also keeps pi-web away from Tailscale Serve.
    this.child = spawn(this.binary, ["-p", String(this.port), "-host", "127.0.0.1"], { env: this.env, cwd: this.dir, stdio: ["ignore", log, log] });
    if (this.service) writeFileSync(join(this.dir, "main-pid"), `${this.child.pid}\n`);
    await waitFor(this.name, () => fetch(this.url).then(() => true, () => false));
    if (this.service) this.watchForRestart();
    return this;
  }

  /** What systemd does with `restart`. */
  async watchForRestart() {
    const child = this.child;
    const restarts = () => (existsSync(this.systemctlCalls) ? readFileSync(this.systemctlCalls, "utf8").match(/ restart /g)?.length ?? 0 : 0);
    const before = restarts();
    while (restarts() === before) {
      if (child.exitCode !== null || child.signalCode !== null || this.stopped) return;
      await sleep(50);
    }
    await this.end(child);
    if (!this.stopped) await this.start();
  }

  async end(child = this.child) {
    if (!child || child.exitCode !== null || child.signalCode !== null) return;
    const gone = new Promise((ok) => child.once("exit", ok));
    child.kill("SIGTERM");
    await gone;
  }

  async stop() {
    this.stopped = true;
    await this.end();
  }

  api(path, body) {
    return fetch(this.url + path, {
      method: body === undefined ? "GET" : "POST",
      headers: { "X-Pi-Token": this.token, "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    }).then((res) => res.json());
  }

  version = () => this.api("/api/version").then((info) => info.current, () => "down");

  async startSession() {
    const { id } = await this.api("/api/new-session", { path: join(this.dir, "project") });
    const body = new FormData();
    body.set("message", "keep going [[slow:600000]]");
    await fetch(`${this.url}/api/chat?id=${id}`, { method: "POST", headers: { "X-Pi-Token": this.token }, body });
    return id;
  }

  ctl(...args) {
    return new Promise((ok) => {
      const child = spawn("python3", [CTL, ...args], { env: this.env });
      let [out, err] = ["", ""];
      child.stdout.on("data", (data) => (out += data));
      child.stderr.on("data", (data) => (err += data));
      child.on("close", (code) => ok({ code, out, err }));
    });
  }
}

async function addMachines(hub, computers) {
  for (const computer of computers) {
    const saved = await hub.api("/api/machines", { name: computer.name, url: computer.url, token: computer.token });
    if (saved.id !== computer.name) throw new Error(JSON.stringify(saved));
  }
}

const resultsOf = (update) => update.machines.map(({ id, result }) => `${id || "hub"}=${result}`).join(" ");

async function updateAllInTheBrowser(binaries, env) {
  console.log("\nUpdate all, from the settings page");
  const [hub, pirc, laptop] = await Promise.all([
    new Computer("hub", binaries.hub, binaries.next, env).start(),
    new Computer("pirc", binaries.beta44, binaries.next, env).start(),
    new Computer("laptop", binaries.beta45, binaries.next, env).start(),
  ]);
  await addMachines(hub, [pirc, laptop]);
  const busy = await pirc.startSession();
  await waitFor("the session to run", async () => (await pirc.api("/api/metrics")).workers.some((w) => w.session_id === busy && w.state === "running"));

  const browser = await chromium.launch();
  const open = async (device) => {
    const context = await browser.newContext(device);
    await context.addCookies([{ name: "pi_token", value: hub.token, url: hub.url }]);
    const page = await context.newPage();
    await page.goto(`${hub.url}/settings?section=machines`);
    return page;
  };
  const views = {
    desktop: await open({ viewport: { width: 1280, height: 900 } }),
    phone: await open(devices["iPhone 13"]),
  };
  const shoot = async (name) => {
    if (!shots) return;
    mkdirSync(shots, { recursive: true });
    for (const [view, page] of Object.entries(views)) {
      await page.screenshot({ path: join(shots, `${name}-${view}.png`), animations: "disabled" });
    }
  };
  try {
    for (const page of Object.values(views)) {
      await page.locator("[data-machines-check-updates]").click();
      await page.locator('[data-machine-row="laptop"] [data-machine-update]').waitFor();
      await page.locator('[data-machine-row=""] [data-machine-update]').waitFor();
    }
    await shoot("1-updates-available");
    for (const page of Object.values(views)) {
      await page.locator("[data-machines-update-all]").click();
      await page.getByRole("alertdialog").waitFor();
    }
    await shoot("2-confirm");
    const warning = await views.desktop.getByRole("alertdialog").innerText();
    check("the warning gives the order, the running session and the unknown service",
      /In this order: pirc, laptop, /.test(warning) && /stopped on pirc: 1/.test(warning) && /by hand on pirc, laptop/.test(warning), warning);
    await views.desktop.getByRole("alertdialog").getByRole("button", { name: "Update all" }).click();
    await views.phone.getByRole("alertdialog").getByRole("button", { name: "Update all" }).click();
    await waitFor("laptop to be next", async () => resultsOf((await hub.api("/api/machines/update")).update).includes("pirc=updated"));
    for (const page of Object.values(views)) await page.getByText(`Updated to ${NEW}.`).first().waitFor();
    await shoot("3-in-progress");
    await views.desktop.getByText(`Updated to ${NEW}.`).nth(2).waitFor({ timeout: 90_000 });
    await views.phone.getByText(`Updated to ${NEW}.`).nth(2).waitFor({ timeout: 90_000 });
    await shoot("4-done");
    const { update } = await hub.api("/api/machines/update");
    check("beta.44, beta.45 and then the hub are updated", resultsOf(update) === "pirc=updated laptop=updated hub=updated", resultsOf(update));
    for (const computer of [hub, pirc, laptop]) {
      check(`${computer.name} runs ${NEW}`, (await computer.version()) === NEW, await computer.version());
    }
    const restarts = readFileSync(pirc.systemctlCalls, "utf8").match(/ restart /g).length;
    check("two tabs restarted each machine once", restarts === 1, `${restarts} restarts`);
  } finally {
    await browser.close();
  }
}

async function updateWithTheCLI(binaries, env) {
  console.log("\npi-web-ctl, from the hub");
  const [hub, pirc] = await Promise.all([
    new Computer("cli-hub", binaries.hub, binaries.next, env).start(),
    new Computer("cli-pirc", binaries.beta44, binaries.next, env).start(),
  ]);
  await addMachines(hub, [pirc]);
  const busy = await pirc.startSession();
  const refused = await hub.ctl("server", "update", "--machine", "cli-pirc", "--yes");
  check("a running session needs --stop-sessions", refused.code === 1 && refused.err.includes(`--stop-sessions ${busy}`), refused.err);
  check("and nothing was installed", (await pirc.version()) === "v0.0.1-beta.44");
  const done = await hub.ctl("server", "update", "--machine", "all", "--yes", "--stop-sessions", busy);
  check("--machine all updates both, across the hub's own restart",
    done.code === 0 && (await hub.version()) === NEW && (await pirc.version()) === NEW, done.err + done.out);
  const status = await hub.ctl("server", "update-status");
  check("update-status still knows how it went", status.code === 0 && status.out.match(/"result": "updated"/g)?.length === 2, status.out);
}

async function whatTheInboxSaysAfterAnUpdate(binaries, env) {
  console.log("\nThe inbox after an update that stopped a session");
  for (const [who, headers, kind, how] of [
    ["the user on the page", (computer) => ({ Origin: computer.url }), "restarted", "user"],
    ["a program", () => ({}), "cut_off", "request"],
  ]) {
    const computer = await new Computer(`inbox-${how}`, binaries.hub, binaries.next, env).start();
    const busy = await computer.startSession();
    await waitFor("the session to run", async () => (await computer.api("/api/metrics")).workers.some((w) => w.session_id === busy && w.state === "running"));
    await computer.api("/api/machines/versions", {});
    await fetch(`${computer.url}/api/machines/update`, {
      method: "POST",
      headers: { "X-Pi-Token": computer.token, "Content-Type": "application/json", ...headers(computer) },
      body: JSON.stringify({ machines: [{ id: "", stopSessions: [busy], endTerminals: [] }] }),
    });
    await waitFor("the new version", async () => (await computer.version()) === NEW);
    const entries = await waitFor("the entry", async () => {
      const { entries } = await computer.api("/api/inbox");
      return entries.length && entries;
    });
    check(`updated by ${who}: one entry, ${kind}, with the session`,
      entries.length === 1 && entries[0].kind === kind && entries[0].text === how && entries[0].sessions.map((s) => s.sessionId).join() === busy, JSON.stringify(entries));
  }
}

async function updateWithoutAService(binaries, env) {
  console.log("\nMachines that no service runs");
  const [hub, old, current] = await Promise.all([
    new Computer("plain-hub", binaries.hub, binaries.next, env).start(),
    new Computer("plain-old", binaries.beta44, binaries.next, env, { service: false }).start(),
    new Computer("plain-new", binaries.hub, binaries.next, env, { service: false }).start(),
  ]);
  await addMachines(hub, [old, current]);
  await hub.api("/api/machines/versions", {});
  const update = async (id) => {
    await hub.api("/api/machines/update", { machines: [{ id }] });
    const { update } = await waitFor(id, async () => {
      const state = await hub.api("/api/machines/update");
      return state.update.finishedAt && state;
    }, 200_000);
    return update.machines[0];
  };
  const kept = await update("plain-new");
  check("this version is installed there and keeps running", kept.result === "restart_needed" && (await current.version()) === HUB, JSON.stringify(kept));
  const lost = await update("plain-old");
  check("beta.44 exits, and the hub says it did not come back", lost.result === "no_return" && (await old.version()) === "down", JSON.stringify(lost));
  await old.start();
  check("the new version was installed there all the same", (await old.version()) === NEW, await old.version());
}

let registry;
try {
  registry = await startRegistry();
  const binaries = { beta44: release("v0.0.1-beta.44"), beta45: release("v0.0.1-beta.45"), hub: buildAs(HUB), next: buildAs(NEW) };
  for (const scenario of [updateAllInTheBrowser, updateWithTheCLI, whatTheInboxSaysAfterAnUpdate, updateWithoutAService]) {
    await scenario(binaries, registry.env);
  }
} catch (err) {
  check("run", false, err.stack);
} finally {
  await Promise.all([...servers.values()].map((server) => server.stop()));
  registry?.close();
  if (keep || failures) console.log(`\nkept ${root}`);
  else rmSync(root, { recursive: true, force: true });
}
console.log(failures ? `\n${failures} failed` : "\nall ok");
process.exit(failures ? 1 : 0);
