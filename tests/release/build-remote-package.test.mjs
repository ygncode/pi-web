// scripts/build-remote-package.mjs with this repository, in a copy of its tracked files.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";

const REPO = join(import.meta.dirname, "../..");
const work = mkdtempSync(join(tmpdir(), "pi-remote-package-"));
after(() => rmSync(work, { recursive: true, force: true }));

const checkout = join(work, "checkout");
const NEEDED = [".pi", "init", "npm", "scripts", "install.sh", "install.ps1", "uninstall.sh", "uninstall.ps1", "LICENSE", "package.json"];
const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8" });
for (const file of git(REPO, "ls-files", "-z", "--", ...NEEDED).split("\0").filter(Boolean)) {
  mkdirSync(dirname(join(checkout, file)), { recursive: true });
  cpSync(join(REPO, file), join(checkout, file));
}
git(checkout, "init", "-q");
git(checkout, "add", "-A");
// What a build or a test can leave there.
writeFileSync(join(checkout, ".pi", "extensions", "left.ts"), "");

const build = (folder) =>
  spawnSync(process.execPath, [join(checkout, "scripts", "build-remote-package.mjs"), folder], { encoding: "utf8" });

test("refuses to build without the checksums", () => {
  const { status, stderr } = build(join(work, "none"));
  assert.equal(status, 1);
  assert.match(stderr, /checksums\.txt is missing/);
  assert.ok(!existsSync(join(work, "none")));
});

test("has exactly what a computer needs", () => {
  writeFileSync(join(checkout, "checksums.txt"), "sums\n");
  const folder = join(work, "package");
  const { status, stderr } = build(folder);
  assert.equal(status, 0, stderr);

  // As npm publishes it, which leaves files out by rules of its own.
  const [{ files }] = JSON.parse(
    execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { cwd: folder, encoding: "utf8" }),
  );
  assert.deepEqual(files.map(({ path }) => path).sort(), [
    ".pi/extensions/lib/kept-session.ts",
    ".pi/extensions/lib/preview-tool.ts",
    ".pi/extensions/lib/program.ts",
    ".pi/extensions/lib/session-status.ts",
    ".pi/extensions/lib/terminal-live.ts",
    ".pi/extensions/package.json",
    ".pi/extensions/pi-ask.ts",
    ".pi/extensions/pi-web.ts",
    ".pi/skills/pi-web/SKILL.md",
    ".pi/skills/pi-web/references/machines.md",
    ".pi/skills/pi-web/references/swarms.md",
    ".pi/skills/pi-web/references/themes.md",
    ".pi/skills/pi-web/references/updates.md",
    ".pi/skills/pi-web/references/website.md",
    ".pi/skills/pi-web/scripts/pi_web.py",
    "LICENSE",
    "README.md",
    "checksums.txt",
    "init/com.pi-web.plist",
    "init/pi-web.service",
    "install.ps1",
    "install.sh",
    "package.json",
    "scripts/run-lifecycle.mjs",
    "uninstall.ps1",
    "uninstall.sh",
  ]);

  const own = JSON.parse(readFileSync(join(folder, "package.json"), "utf8"));
  const web = JSON.parse(readFileSync(join(REPO, "package.json"), "utf8"));
  assert.equal(own.name, "@ygncode/pi-remote");
  // npm's provenance needs the repository.
  for (const field of ["version", "pi", "keywords", "dependencies", "peerDependencies", "repository"]) {
    assert.deepEqual(own[field], web[field], field);
  }
  assert.deepEqual(own.scripts, { postinstall: web.scripts.postinstall });
  assert.match(readFileSync(join(folder, "README.md"), "utf8"), /^# @ygncode\/pi-remote/);

  assert.equal(build(folder).status, 1, "wrote into a folder that exists");
});
