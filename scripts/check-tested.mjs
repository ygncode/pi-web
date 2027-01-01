#!/usr/bin/env node
// Looks whether the code of the checked out commit has a green full CI run on main.
//
//   scripts/check-tested.mjs    needs gh, and git with the commit and its parent
//
// The run of the parent counts too when the commit changes nothing but the version in
// package.json and package-lock.json, as `npm version` does. Exits with 1 and says why when
// there is no such run. release.yml publishes nothing then; ci.yml runs all tests.
import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";

// All of these, because a run can be green with jobs that were skipped.
const REQUIRED_JOBS = ["Test (check-web)", "Test (check-rest)", "Test (Windows)", "E2E build", "E2E (Playwright)"];
const VERSION = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

const run = (command, ...args) =>
  execFileSync(command, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const git = (...args) => run("git", ...args);
const github = (path) => JSON.parse(run("gh", "api", `repos/{owner}/{repo}/${path}`));

/** The parent, if `commit` differs from it only in the version. */
function parentWithSameCode(commit) {
  const [, ...parents] = git("rev-list", "--parents", "-n1", commit).trim().split(" ");
  if (parents.length !== 1) return undefined;
  const [parent] = parents;
  const changes = git("diff-tree", "-r", "--no-renames", "--raw", parent, commit).trim().split("\n");
  const files = changes.map(
    (line) => line.match(/^:100644 100644 \w+ \w+ M\t(package\.json|package-lock\.json)$/)?.[1],
  );
  const changesOnlyVersion = (file) => {
    const after = git("show", `${commit}:${file}`);
    const { version } = JSON.parse(after);
    const expected = JSON.parse(git("show", `${parent}:${file}`));
    expected.version = version;
    if (file === "package-lock.json") expected.packages[""].version = version;
    return VERSION.test(version) && after === `${JSON.stringify(expected, null, 2)}\n`;
  };
  return files.every((file) => file && changesOnlyVersion(file)) ? parent : undefined;
}

/** The full CI runs of a commit on main, each with what is wrong with it, if anything. */
function fullRuns(commit) {
  const { workflow_runs: runs } = github(
    `actions/workflows/ci.yml/runs?head_sha=${commit}&event=push&branch=main&per_page=100`,
  );
  return runs
    .filter((each) => each.head_sha === commit && each.event === "push" && each.head_branch === "main")
    .map(({ id, status, conclusion, html_url: url }) => {
      if (status !== "completed") return { url, problem: `is not finished (${status})` };
      if (conclusion !== "success") return { url, problem: `is not green (${conclusion})` };
      const { jobs } = github(`actions/runs/${id}/jobs?per_page=100`);
      const missing = REQUIRED_JOBS.filter(
        (name) => !jobs.some((job) => job.name === name && job.conclusion === "success"),
      );
      return { url, problem: missing.length ? `did not run: ${missing.join(", ")}` : "" };
    });
}

function report(level, title, lines) {
  console.log(`::${level} title=${title}::${lines.join("%0A")}`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `**${title}**\n\n${lines.join("\n\n")}\n`);
  }
}

const commit = git("rev-parse", "HEAD").trim();
const parent = parentWithSameCode(commit);
const problems = [];
for (const candidate of parent ? [commit, parent] : [commit]) {
  const name = `${candidate.slice(0, 8)}${candidate === parent ? ", the parent with the same code" : ""}`;
  const runs = fullRuns(candidate);
  const green = runs.find(({ problem }) => !problem);
  if (green) {
    report("notice", "Tested", [`Green full CI run of ${name}: ${green.url}`]);
    process.exit(0);
  }
  if (runs.length === 0) problems.push(`${name}: no CI run on main.`);
  for (const { url, problem } of runs) problems.push(`${name}: the CI run ${problem}: ${url}`);
}
if (!parent) {
  problems.push("The run of a parent does not count: this commit changes more than the version, or is a merge.");
}
report("error", "No green full CI run for this code", problems);
process.exit(1);
