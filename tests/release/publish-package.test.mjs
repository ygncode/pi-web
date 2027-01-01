// scripts/publish-package.sh, say-how-published.sh and note-missing-packages.mjs with stand-ins for npm and gh.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { after, beforeEach, test } from "node:test";

const SCRIPTS = join(import.meta.dirname, "../../scripts");
const NAME = "@ygncode/pi-remote";
const work = mkdtempSync(join(tmpdir(), "publish-package-"));
after(() => rmSync(work, { recursive: true, force: true }));
const shim = join(work, "shim");
mkdirSync(shim);
const stateFile = join(work, "state.json");
// npm with one package: versions are the contents of its file index.js.
writeFileSync(join(shim, "npm"), `#!${process.execPath}
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const state = JSON.parse(fs.readFileSync(${JSON.stringify(stateFile)}));
const [command, ...args] = process.argv.slice(2);
const option = (name) => args[args.indexOf(name) + 1];
const save = () => fs.writeFileSync(${JSON.stringify(stateFile)}, JSON.stringify(state));
// With a setting on npmjs.com npm uses that instead of the token, for what it allows.
const usesSetting = state.setting && process.env.NPM_ID_TOKEN !== "unused";
const fail = (code) => { console.error("npm error code " + code); process.exit(1); };
const versionOf = (spec) => spec.slice(1).split("@")[1];
if (command === "view") {
  if (state.isDown) fail("E500");
  if (args[1] === "_npmUser") {
    if (state.cached > 0) { state.cached--; save(); fail("E404"); }
    save();
    console.log(state.by ?? "");
    process.exit(0);
  }
  if (Object.keys(state.versions).length === 0) fail("E404");
  const version = versionOf(args[0]);
  if (version) version in state.versions ? console.log(JSON.stringify(version)) : fail("E404");
  else { const tag = state.tags[args[1].split(".")[1]]; if (tag) console.log(JSON.stringify(tag)); }
} else if (command === "pack") {
  const folder = fs.mkdtempSync(${JSON.stringify(join(work, "pack-"))}), isLocal = path.isAbsolute(args[0]);
  fs.mkdirSync(folder + "/package");
  fs.writeFileSync(folder + "/package/index.js", isLocal ? fs.readFileSync(args[0] + "/index.js") : state.versions[versionOf(args[0])]);
  execFileSync("tar", ["-czf", option("--pack-destination") + "/x.tgz", "-C", folder, "package"]);
} else {
  state.calls.push([command, ...args].map((arg) => path.isAbsolute(arg) ? "FOLDER" : arg).join(" "));
  save();
  if (args.includes("--dry-run")) process.exit(0);
  if (state.fails === command) fail("E403");
  if (usesSetting ? !state.setting.includes(command) : !process.env.NODE_AUTH_TOKEN) fail("E401");
  if (command === "publish") {
    const { version } = JSON.parse(fs.readFileSync(args[0] + "/package.json"));
    if (version in state.versions) fail("E403");
    state.versions[version] = fs.readFileSync(args[0] + "/index.js", "utf8");
    state.tags[option("--tag")] = version;
    state.by = usesSetting ? "GitHub Actions <npm-oidc-no-reply@github.com>" : "somebody <a@b.c>";
  } else state.tags[args[2]] = versionOf(args[1]);
  save();
}
`);
writeFileSync(join(shim, "gh"), `#!${process.execPath}
const fs = require("fs"), state = JSON.parse(fs.readFileSync(${JSON.stringify(stateFile)}));
if (process.argv[3] === "view") console.log(state.notes);
else { state.notes = fs.readFileSync(0, "utf8"); state.edits++; fs.writeFileSync(${JSON.stringify(stateFile)}, JSON.stringify(state)); }
`);
for (const name of ["npm", "gh"]) chmodSync(join(shim, name), 0o755);
const env = { ...process.env, PATH: shim + delimiter + process.env.PATH, NODE_AUTH_TOKEN: "made-up", PUBLISH_POLL_SECONDS: "0" };

const folder = join(work, "package");
const state = () => JSON.parse(readFileSync(stateFile, "utf8"));
const change = (values) => writeFileSync(stateFile, JSON.stringify({ ...state(), ...values }));
const pack = (version, content = `code of ${version}`) => {
  writeFileSync(join(folder, "package.json"), JSON.stringify({ name: NAME, version }));
  writeFileSync(join(folder, "index.js"), content);
};
const publish = (tag, ...args) => publishWith({}, tag, ...args);
const publishWith = (more, tag, ...args) => {
  const { status, stdout, stderr } = spawnSync(join(SCRIPTS, "publish-package.sh"), [folder, tag, ...args], { env: { ...env, ...more }, encoding: "utf8" });
  return { status, stdout, stderr };
};
const sayHow = (...args) => {
  const { status, stdout } = spawnSync(join(SCRIPTS, "say-how-published.sh"), args, { env: { ...env, NODE_AUTH_TOKEN: "" }, encoding: "utf8" });
  return { status, stdout };
};
const PUBLISH = "publish FOLDER --access public --tag beta --provenance";

beforeEach(() => {
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder);
  writeFileSync(stateFile, JSON.stringify({ versions: {}, tags: {}, calls: [], notes: "", edits: 0 }));
  pack("1.0.0-beta.10");
});

test("publishes the first version, and it is what a plain install gets", () => {
  assert.equal(publish("v1.0.0-beta.10").status, 0);
  assert.deepEqual(state().calls, [PUBLISH, `dist-tag add ${NAME}@1.0.0-beta.10 latest`]);
  assert.deepEqual(state().tags, { beta: "1.0.0-beta.10", latest: "1.0.0-beta.10" });
});

test("beta.10 comes after beta.9", () => {
  change({ versions: { "1.0.0-beta.9": "old" }, tags: { beta: "1.0.0-beta.9", latest: "1.0.0-beta.9" } });
  assert.equal(publish("v1.0.0-beta.10").status, 0);
  assert.equal(state().tags.latest, "1.0.0-beta.10");
});

test("a release goes to latest and leaves beta alone", () => {
  change({ versions: { "1.0.0-beta.9": "old" }, tags: { beta: "1.0.0-beta.9", latest: "1.0.0-beta.9" } });
  pack("1.0.0");
  assert.equal(publish("v1.0.0").status, 0);
  assert.deepEqual(state().tags, { beta: "1.0.0-beta.9", latest: "1.0.0" });
});

test("again after npm refused it", () => {
  change({ fails: "publish" });
  assert.notEqual(publish("v1.0.0-beta.10").status, 0);
  assert.deepEqual(state().calls, [PUBLISH, PUBLISH]); // without and with the token
  assert.deepEqual(state().versions, {});
  change({ fails: "", calls: [] });
  assert.equal(publish("v1.0.0-beta.10").status, 0);
  assert.equal(state().tags.latest, "1.0.0-beta.10");
});

test("again after only the tag failed: nothing is published twice", () => {
  change({ fails: "dist-tag" });
  assert.notEqual(publish("v1.0.0-beta.10").status, 0);
  assert.deepEqual(state().tags, { beta: "1.0.0-beta.10" });
  change({ fails: "", calls: [] });
  assert.equal(publish("v1.0.0-beta.10").status, 0);
  assert.deepEqual(state().calls, [`dist-tag add ${NAME}@1.0.0-beta.10 latest`]);
});

test("a re-run of an older release takes no tag back", () => {
  const tags = { beta: "1.0.0-beta.11", latest: "1.0.0-beta.11" };
  change({ versions: { "1.0.0-beta.10": "code of 1.0.0-beta.10", "1.0.0-beta.11": "new" }, tags });
  assert.equal(publish("v1.0.0-beta.10").status, 0);
  assert.deepEqual(state().calls, []);
  // Also when it was never published: npm would put beta on it.
  change({ versions: { "1.0.0-beta.11": "new" } });
  assert.match(publish("v1.0.0-beta.10").stderr, /newer than/);
  assert.deepEqual([state().calls, state().tags], [[], tags]);
});

const TAG = `dist-tag add ${NAME}@1.0.0-beta.10 latest`;
const NO_TOKEN = { NODE_AUTH_TOKEN: "" };

test("without a setting on npmjs.com the token publishes, and the release says so", () => {
  assert.equal(publish("v1.0.0-beta.10").status, 0);
  const { status, stdout } = sayHow("v1.0.0-beta.10", NAME);
  assert.equal(status, 0);
  assert.match(stdout, /::warning.*pi-remote 1\.0\.0-beta\.10 was published with the token, which npm ends on 28 February 2027/);
});

test("publishing does not wait until npm says how, and the release says it also when npm's answers are 5 minutes old", () => {
  change({ cached: 30 }); // one question every 10 seconds
  assert.equal(publish("v1.0.0-beta.10").status, 0);
  assert.equal(state().cached, 30);
  const { status, stdout } = sayHow("v1.0.0-beta.10", NAME);
  assert.equal(status, 0);
  assert.match(stdout, /::warning.*was published with the token/);
});

test("a release does not fail because npm never says it", () => {
  change({ cached: 1000 });
  const { status, stdout } = sayHow("v1.0.0-beta.10", NAME);
  assert.equal(status, 0);
  assert.match(stdout, /::notice.*does not say yet/);
});

test("with the setting no token is needed", () => {
  change({ setting: ["publish", "dist-tag"] });
  assert.equal(publishWith(NO_TOKEN, "v1.0.0-beta.10").status, 0);
  const { stdout } = sayHow("v1.0.0-beta.10", NAME);
  assert.match(stdout, /::notice.*was published without the token/);
  assert.doesNotMatch(stdout, /::warning/);
  assert.deepEqual(state().calls, [PUBLISH, TAG]);
});

test("a setting that does not allow the tag, or publishing: the token does it", () => {
  for (const setting of [["publish"], ["dist-tag"], []]) {
    change({ setting, versions: {}, tags: {}, calls: [] });
    const { status, stdout } = publish("v1.0.0-beta.10");
    assert.equal(status, 0, stdout);
    assert.equal(state().tags.latest, "1.0.0-beta.10");
    assert.match(stdout, /::warning.*npm refused/);
  }
});

test("neither the setting nor the token: it fails and publishes nothing", () => {
  assert.notEqual(publishWith(NO_TOKEN, "v1.0.0-beta.10").status, 0);
  assert.deepEqual([state().versions, state().calls], [{}, [PUBLISH]]);
  // Later, with the setting, the same job goes through.
  change({ setting: ["publish", "dist-tag"], calls: [] });
  assert.equal(publishWith(NO_TOKEN, "v1.0.0-beta.10").status, 0);
  assert.equal(state().tags.latest, "1.0.0-beta.10");
});

test("stops when npm has other files under this version", () => {
  change({ versions: { "1.0.0-beta.10": "of somebody else" }, tags: { beta: "1.0.0-beta.10" } });
  assert.match(publish("v1.0.0-beta.10").stderr, /find out why/);
  assert.deepEqual(state().calls, []);
});

test("does nothing when npm does not answer, or for another tag", () => {
  change({ isDown: true });
  assert.match(publish("v1.0.0-beta.10").stderr, /does not say/);
  change({ isDown: false });
  assert.match(publish("v1.0.0-beta.11").stderr, /not v1.0.0-beta.11/);
  assert.deepEqual(state().calls, []);
});

test("a dry run changes nothing", () => {
  assert.equal(publish("v1.0.0-beta.10", "--dry-run").status, 0);
  assert.deepEqual(state().calls, ["publish FOLDER --dry-run --ignore-scripts --access public --tag beta"]);
  assert.deepEqual([state().versions, state().tags], [{}, {}]);
});

test("the notes of the release name what is missing, until it is there", () => {
  const note = (web, remote) =>
    execFileSync(process.execPath, [join(SCRIPTS, "note-missing-packages.mjs"), "v1", `@ygncode/pi-web=${web}`, `${NAME}=${remote}`], { env, encoding: "utf8" });
  change({ notes: "## What's Changed\n\n* a change" });
  note("success", "success");
  assert.equal(state().edits, 0);
  assert.match(note("success", "failure"), /::error.*pi-remote v1 is not on npm/);
  assert.match(state().notes, /Not on npm yet: @ygncode\/pi-remote\.\*\*[^]*## What's Changed\n\n\* a change$/);
  note("failure", "skipped");
  assert.match(state().notes, /Not on npm yet: @ygncode\/pi-web and @ygncode\/pi-remote/);
  assert.equal(state().notes.match(/Not on npm/g).length, 1);
  note("success", "success");
  assert.equal(state().notes, "## What's Changed\n\n* a change");
});
