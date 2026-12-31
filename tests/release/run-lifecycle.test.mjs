// scripts/run-lifecycle.mjs beside a stand-in for the installer, never the real one.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";

const SCRIPT = join(import.meta.dirname, "../../scripts/run-lifecycle.mjs");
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
  const { PI_CODING_AGENT_DIR, ...inherited } = process.env;
  const result = spawnSync(process.execPath, [join(folder, "scripts/run-lifecycle.mjs")], {
    cwd: folder,
    encoding: "utf8",
    env: { ...inherited, HOME: home, npm_lifecycle_event: "postinstall", ...env },
  });
  return { ...result, installed: existsSync(join(folder, "installed")) };
}

for (const [what, path, git] of [
  ["a clone", "lab/pi-web", "folder"],
  ["a worktree", "lab/pi-web", "file"],
  ["a clone sorted by host, as pi sorts its own", "git/github.com/ygncode/pi-web", "folder"],
  ["a clone beside pi's folders", "home/.pi/agent/git-work/pi-web", "folder"],
]) {
  test(`${what} is left alone`, () => {
    const folder = join(work, path);
    addPackage(folder, git);
    const result = postinstall(folder);
    assert.equal(result.installed, false);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /git checkout/);
  });
}

for (const [what, path, git, agentDir] of [
  ["npm", "home/.pi/agent/npm/node_modules/@ygncode/pi-web"],
  ["npm, inside a checkout", "lab/app/.pi/npm/node_modules/@ygncode/pi-web"],
  ["pi install git:", "home/.pi/agent/git/github.com/ygncode/pi-web", "folder"],
  ["pi install -l git:", "lab/app/.pi/git/github.com/ygncode/pi-web", "folder"],
  ["pi -e git:", "home/.pi/agent/tmp/extensions/git-github.com/0a1b2c3d/ygncode/pi-web", "folder"],
  ["pi install git: with another agent folder", "agent/git/github.com/ygncode/pi-web", "folder", "agent"],
  ["pi install git: with an agent folder in ~", "home/agent/git/github.com/ygncode/pi-web", "folder", "~/agent"],
]) {
  test(`${what} runs the installer`, () => {
    mkdirSync(join(work, "lab/app/.git"), { recursive: true });
    const folder = join(work, path);
    addPackage(folder, git);
    const env = agentDir && { PI_CODING_AGENT_DIR: agentDir.startsWith("~") ? agentDir : join(work, agentDir) };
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
  assert.equal(postinstall(folder, { PI_CODING_AGENT_DIR: join(work, "agent") }).installed, true);
});

test("an installer that fails is an error", () => {
  const folder = join(work, "node_modules/@ygncode/pi-web");
  addPackage(folder);
  assert.equal(postinstall(folder, { STATUS: "3" }).status, 3);
});
