// Who may publish: npm trusts the file release.yml, so every job in it that can prove to be
// this workflow ("id-token") can publish a version that installed pi-webs accept.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const workflow = readFileSync(join(import.meta.dirname, "../../.github/workflows/release.yml"), "utf8").replace(/^ *#.*\n/gm, "");
const [head, body] = workflow.split(/^jobs:\n/m);
const jobs = Object.fromEntries(body.split(/^  (?=[\w-]+:\n)/m).filter(Boolean).map((job) => [job.match(/^[\w-]+/)[0], job]));

/** The permissions in a text at this indent, or null without any. */
function permissions(text, indent) {
  const block = text.match(new RegExp(`^${indent}permissions:(.*)\\n((?:${indent}  .*\\n)*)`, "m"));
  if (!block) return null;
  assert.equal(block[1].trim(), "", "permissions are listed one by one, not as write-all");
  return Object.fromEntries(block[2].trim().split("\n").map((line) => line.trim().split(/: */)));
}

test("without permissions of its own a job can only read", () => {
  assert.deepEqual(permissions(head, ""), { contents: "read" });
});

test("only the two jobs that publish can prove to be this workflow, or have npm's token", () => {
  assert.ok(Object.keys(jobs).length >= 7, "found the jobs");
  const publishing = ["npm", "npm-remote"];
  assert.deepEqual(Object.keys(jobs).filter((name) => "id-token" in (permissions(jobs[name], "    ") ?? {})), publishing);
  assert.deepEqual(Object.keys(jobs).filter((name) => jobs[name].includes("NPM_TOKEN")), publishing);
});

test("the jobs that publish run no code of our dependencies", () => {
  for (const name of ["npm", "npm-remote"]) {
    assert.doesNotMatch(jobs[name], /npm ci|npm run|npx|make |npm (install|i)\b(?! --global npm@\d+\.\d+\.\d+\n)/, name);
  }
});

test("only the release and its notes can write to the repository", () => {
  assert.deepEqual(Object.keys(jobs).filter((name) => permissions(jobs[name], "    ")?.contents === "write"), ["release", "missing"]);
});

test("nothing is public before the tests, the builds and the check of the full CI run", () => {
  const needs = (name) => (jobs[name].match(/^    needs: (.*)$/m)?.[1] ?? "").match(/[\w-]+/g) ?? [];
  const before = (name) => needs(name).flatMap((each) => [each, ...before(each)]);
  for (const name of ["release", "npm", "npm-remote"]) {
    assert.doesNotMatch(jobs[name], /^    if:/m, `${name} is skipped when a job before it fails`);
    for (const each of ["test", "build", "package", "tested"]) assert.ok(before(name).includes(each), `${name} waits for ${each}`);
  }
  assert.match(jobs.test, /half: \[check-web, check-rest\]/);
});
