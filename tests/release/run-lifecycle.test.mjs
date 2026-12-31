// scripts/run-lifecycle.mjs beside a stand-in for the installer, never the real one.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";

const SCRIPT = join(import.meta.dirname, "../../scripts/run-lifecycle.mjs");
const PI_INSTALL = { npm_command: "install", npm_config_omit: "dev", npm_config_legacy_peer_deps: "true" };
const MANAGED = "home/.pi/agent/git/github.com/ygncode/pi-web";
let work, home;

beforeEach(() => {
  work = mkdtempSync(join(tmpdir(), "run-lifecycle-"));
  home = join(work, "home");
  mkdirSync(home);
});
afterEach(() => rmSync(work, { recursive: true, force: true }));

function addPackage(folder, git) {
  mkdirSync(join(folder, "scripts"), { recursive: true });
  cpSync(SCRIPT, join(folder, "scripts/run-lifecycle.mjs"));
  writeFileSync(join(folder, "package.json"), JSON.stringify({ name: "@ygncode/pi-web", version: "1.2.3" }));
  writeFileSync(join(folder, "install.sh"), 'echo "$npm_package_name $npm_package_version" > "$(dirname "$0")/installed"\nexit "${STATUS:-0}"\n');
  if (git === "folder") mkdirSync(join(folder, ".git"));
  if (git === "file") writeFileSync(join(folder, ".git"), "gitdir: /elsewhere\n");
}

function postinstall(folder, env = {}) {
  const inherited = Object.fromEntries(
    Object.entries(process.env).filter(([name]) => !/^(npm_|PI_CODING_AGENT_DIR$|NODE_ENV$)/i.test(name)),
  );
  const result = spawnSync(process.execPath, [join(folder, "scripts/run-lifecycle.mjs")], {
    cwd: folder,
    encoding: "utf8",
    env: { ...inherited, HOME: home, ...env },
  });
  return { ...result, installed: existsSync(join(folder, "installed")) };
}

// Even with the options of pi: only the folder is wrong.
for (const [what, path, git = "folder"] of [
  ["a clone", "lab/pi-web"],
  ["a worktree", "lab/pi-web", "file"],
  ["a worktree in pi's folder", MANAGED, "file"],
  ["a clone sorted by host, as pi sorts its own", "git/github.com/ygncode/pi-web"],
  ["a clone beside pi's folders", "home/.pi/agent/git-work/github.com/ygncode/pi-web"],
  ["a clone in .pi/git without host and owner", "dev/.pi/git/pi-web"],
  ["a clone in .pi/git without owner", "dev/.pi/git/github.com/pi-web"],
  ["a clone in the agent's git without owner", "home/.pi/agent/git/github.com/pi-web"],
  ["a clone in the agent's tmp/extensions", "home/.pi/agent/tmp/extensions/work/ygncode/pi-web"],
]) {
  test(`${what} is left alone`, () => {
    mkdirSync(join(home, ".pi/agent/git"), { recursive: true });
    const folder = join(work, path);
    addPackage(folder, git);
    const result = postinstall(folder, PI_INSTALL);
    assert.equal(result.installed, false);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /git checkout/);
  });
}

for (const [what, env] of [
  ["npm ci", { npm_command: "ci" }],
  ["npm ci with pi's options", { ...PI_INSTALL, npm_command: "ci" }],
  ["npm install", { npm_command: "install" }],
  ["npm install with NODE_ENV=production", { npm_command: "install", NODE_ENV: "production" }],
  ["npm install with legacy-peer-deps", { npm_command: "install", npm_config_legacy_peer_deps: "true" }],
  ["npm install --omit=dev", { npm_command: "install", npm_config_omit: "dev" }],
  ["no npm at all", {}],
]) {
  test(`${what} in a clone of pi does nothing`, () => {
    const folder = join(work, MANAGED);
    addPackage(folder, "folder");
    const result = postinstall(folder, env);
    assert.equal(result.installed, false);
    assert.equal(result.status, 0);
  });
}

test("pi install git: runs the installer with NODE_ENV=production, where npm leaves out omit", () => {
  const folder = join(work, MANAGED);
  addPackage(folder, "folder");
  const { npm_config_omit, ...env } = PI_INSTALL;
  assert.equal(postinstall(folder, { ...env, NODE_ENV: "production" }).installed, true);
});

for (const [what, path, git, agentDir] of [
  ["npm", "home/.pi/agent/npm/node_modules/@ygncode/pi-web"],
  ["npm, inside a checkout", "lab/app/.pi/npm/node_modules/@ygncode/pi-web"],
  ["pi install git:", MANAGED, "folder"],
  ["pi install git: from a group", "home/.pi/agent/git/gitlab.com/group/sub/pi-web", "folder"],
  ["pi install -l git:", "lab/app/.pi/git/github.com/ygncode/pi-web", "folder"],
  ["pi -e git:", "home/.pi/agent/tmp/extensions/git-github.com/0a1b2c3d/ygncode/pi-web", "folder"],
  ["pi install git: with another agent folder", "agent/git/github.com/ygncode/pi-web", "folder", "agent"],
  ["pi install git: with an agent folder in ~", "home/agent/git/github.com/ygncode/pi-web", "folder", "~/agent"],
]) {
  test(`${what} runs the installer`, () => {
    mkdirSync(join(work, "lab/app/.git"), { recursive: true });
    const folder = join(work, path);
    addPackage(folder, git);
    // npm's own packages do not depend on how npm was started.
    const env = git ? { ...PI_INSTALL } : {};
    if (agentDir) env.PI_CODING_AGENT_DIR = agentDir.startsWith("~") ? agentDir : join(work, agentDir);
    const result = postinstall(folder, env);
    assert.equal(result.installed, true, result.stdout + result.stderr);
    assert.equal(result.status, 0);
  });
}

test("pi install git: runs the installer when the agent folder is a link", () => {
  mkdirSync(join(work, "dotfiles"));
  symlinkSync(join(work, "dotfiles"), join(work, "agent"));
  const folder = join(work, "agent/git/github.com/ygncode/pi-web");
  addPackage(folder, "folder");
  assert.equal(postinstall(folder, { ...PI_INSTALL, PI_CODING_AGENT_DIR: join(work, "agent") }).installed, true);
});

test("an installer that fails is an error", () => {
  const folder = join(work, "node_modules/@ygncode/pi-web");
  addPackage(folder);
  assert.equal(postinstall(folder, { STATUS: "3" }).status, 3);
});
