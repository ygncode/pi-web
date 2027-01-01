// scripts/check-tested.mjs with a real git repository and a stand-in for gh.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { after, beforeEach, test } from "node:test";

const SCRIPT = join(import.meta.dirname, "../../scripts/check-tested.mjs");
const ALL_JOBS = ["Test (check-web)", "Test (check-rest)", "Test (Windows)", "E2E build", "E2E (Playwright)"];

const work = mkdtempSync(join(tmpdir(), "check-tested-"));
after(() => rmSync(work, { recursive: true, force: true }));
const shim = join(work, "gh");
writeFileSync(
  shim,
  `#!${process.execPath}
const { runs, isDown } = JSON.parse(require("fs").readFileSync(process.env.FAKE_GITHUB, "utf8"));
if (isDown) { console.error("HTTP 503"); process.exit(1); }
const path = process.argv[3];
const jobsOf = path.match(/actions\\/runs\\/(\\d+)\\/jobs/)?.[1];
console.log(JSON.stringify(jobsOf
  ? { jobs: runs.find((run) => run.id === Number(jobsOf)).jobs }
  : { workflow_runs: runs.filter((run) => path.includes("head_sha=" + run.head_sha)) }));
`,
);
chmodSync(shim, 0o755);

let repo, parent;
const git = (...args) => execFileSync("git", args, { cwd: repo, encoding: "utf8" }).trim();
const write = (file, content) =>
  writeFileSync(join(repo, file), typeof content === "string" ? content : `${JSON.stringify(content, null, 2)}\n`);
const read = (file) => JSON.parse(readFileSync(join(repo, file), "utf8"));
const commit = () => {
  git("add", "-A");
  git("commit", "-qm", "commit", "--allow-empty");
  return git("rev-parse", "HEAD");
};
/** What `npm version` does. */
const bump = (version = "1.0.1") => {
  write("package.json", { ...read("package.json"), version });
  const lock = read("package-lock.json");
  lock.version = lock.packages[""].version = version;
  write("package-lock.json", lock);
};

beforeEach(() => {
  repo = mkdtempSync(join(work, "repo-"));
  git("init", "-qb", "main");
  git("config", "user.name", "Test");
  git("config", "user.email", "test@example.com");
  write("package.json", { name: "app", version: "1.0.0", scripts: { postinstall: "node setup.mjs" } });
  write("package-lock.json", {
    name: "app",
    version: "1.0.0",
    packages: { "": { name: "app", version: "1.0.0" }, "node_modules/qrcode": { version: "1.5.4" } },
  });
  write("main.go", "package main\n");
  parent = commit();
});

let nextId = 1;
const ciRun = (head_sha, { jobs = ALL_JOBS, skipped = [], ...rest } = {}) => ({
  id: nextId,
  html_url: `https://github.example/runs/${nextId++}`,
  head_sha,
  head_branch: "main",
  event: "push",
  status: "completed",
  conclusion: "success",
  jobs: [
    ...jobs.map((name) => ({ name, conclusion: "success" })),
    ...skipped.map((name) => ({ name, conclusion: "skipped" })),
  ],
  ...rest,
});

function check(...runs) {
  const github = join(repo, ".git", "github.json");
  writeFileSync(github, JSON.stringify(runs[0] === "down" ? { isDown: true } : { runs }));
  const { GITHUB_STEP_SUMMARY: _, ...env } = process.env;
  const { status, stdout, stderr } = spawnSync(process.execPath, [SCRIPT], {
    cwd: repo,
    encoding: "utf8",
    env: { ...env, FAKE_GITHUB: github, PATH: `${work}${delimiter}${env.PATH}` },
  });
  return { isTested: status === 0, output: stdout + stderr };
}

test("the green run of the commit itself counts", () => {
  write("main.go", "package main // changed\n");
  assert.equal(check(ciRun(commit())).isTested, true);
});

test("the green run of the parent counts for a version commit", () => {
  bump();
  commit();
  const run = ciRun(parent);
  const { isTested, output } = check(run);
  assert.equal(isTested, true);
  assert.match(output, new RegExp(run.html_url));
});

test("it also counts while the run of the version commit goes on, was left out or is red", () => {
  bump();
  const head = commit();
  for (const own of [
    { status: "in_progress", conclusion: null },
    { jobs: ["Already tested"], skipped: ALL_JOBS },
    { conclusion: "failure" },
  ]) {
    assert.equal(check(ciRun(head, own), ciRun(parent)).isTested, true);
  }
});

for (const [what, change] of Object.entries({
  "another file": () => write("main.go", "package main // changed\n"),
  "a new file": () => write("new.go", "package main\n"),
  "a script in package.json": () =>
    write("package.json", { ...read("package.json"), scripts: { postinstall: "node other.mjs" } }),
  "a dependency in package-lock.json": () => {
    const lock = read("package-lock.json");
    lock.packages["node_modules/qrcode"].version = "9.9.9";
    write("package-lock.json", lock);
  },
  "the mode of package.json": () => chmodSync(join(repo, "package.json"), 0o755),
  "a version that is none": () => write("package.json", { ...read("package.json"), version: "1.0.1; ls" }),
})) {
  test(`the run of the parent does not count with ${what} changed too`, () => {
    bump();
    change();
    const head = commit();
    const { isTested, output } = check(ciRun(parent));
    assert.equal(isTested, false);
    assert.match(output, /changes more than the version/);
    assert.equal(check(ciRun(parent), ciRun(head)).isTested, true);
  });
}

test("the run of a parent does not count for a merge or an empty commit", () => {
  commit();
  assert.equal(check(ciRun(parent)).isTested, false);
  git("checkout", "-qb", "side", parent);
  bump();
  commit();
  git("checkout", "-q", "main");
  git("merge", "-q", "--no-ff", "-m", "merge", "side");
  assert.equal(check(ciRun(parent), ciRun(git("rev-parse", "HEAD^1"))).isTested, false);
});

for (const [what, run, message] of [
  ["still running", { status: "in_progress", conclusion: null }, /is not finished \(in_progress\)/],
  ["waiting", { status: "queued", conclusion: null }, /is not finished \(queued\)/],
  ["red", { conclusion: "failure" }, /is not green \(failure\)/],
  ["cancelled", { conclusion: "cancelled" }, /is not green \(cancelled\)/],
  [
    "green without the browser tests",
    { jobs: ALL_JOBS.filter((name) => name !== "E2E (Playwright)"), skipped: ["E2E (Playwright)"] },
    /did not run: E2E \(Playwright\)/,
  ],
]) {
  test(`a run that is ${what} does not count, and is named`, () => {
    bump();
    commit();
    const bad = ciRun(parent, run);
    const { isTested, output } = check(bad);
    assert.equal(isTested, false);
    assert.match(output, message);
    assert.match(output, new RegExp(bad.html_url));
    // As for a job that is run again once CI is green.
    assert.equal(check(ciRun(parent)).isTested, true);
  });
}

test("runs of a pull request or of another branch do not count", () => {
  for (const other of [{ event: "pull_request" }, { head_branch: "side" }]) {
    const { isTested, output } = check(ciRun(parent, other));
    assert.equal(isTested, false);
    assert.match(output, /no CI run on main/);
  }
});

test("nothing counts when GitHub does not answer", () => {
  assert.equal(check("down").isTested, false);
});

test("the jobs it asks for are those of ci.yml", () => {
  const workflow = readFileSync(join(import.meta.dirname, "../../.github/workflows/ci.yml"), "utf8");
  const script = readFileSync(SCRIPT, "utf8");
  const halves = workflow.match(/^        half: \[(.*)\]$/m)[1].split(", ");
  assert.deepEqual(halves.map((half) => `Test (${half})`), ALL_JOBS.filter((name) => name.includes("check-")));
  for (const name of ALL_JOBS) {
    const inFile = name.includes("check-") ? "Test (${{ matrix.half }})" : name;
    assert.ok(workflow.includes(`\n    name: ${inFile}\n`), `${name} in ci.yml`);
    assert.ok(script.includes(`"${name}"`), `${name} in check-tested.mjs`);
  }
});
