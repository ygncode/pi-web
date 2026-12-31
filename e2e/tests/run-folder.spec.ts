import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { createRunFolder, removeFoldersOfEndedRuns, removeRunFolder } from "../lib/run-folder";
import { realWorkingDir } from "../lib/sessions";
import { expect, test } from "../lib/test";

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "Desktop Chrome", "no browser involved");
});

test("temp folders of tests are inside the folder of this run", () => {
  expect(basename(dirname(realWorkingDir()))).toMatch(
    new RegExp(`^pi-web-e2e-run-${process.ppid}-`),
  );
});

test("a run removes the folders of killed runs, never of one that still goes on", () => {
  const parent = mkdtempSync(join(tmpdir(), "runs-"));
  const ended = spawnSync(process.execPath, ["--version"]).pid;
  const folder = (name: string) => {
    mkdirSync(join(parent, name));
    writeFileSync(join(parent, name, "file"), "");
    return join(parent, name);
  };
  const killed = folder(`pi-web-e2e-run-${ended}-abc123`);
  const running = folder(`pi-web-e2e-run-${process.pid}-abc123`);
  const other = folder(`something-${ended}-abc123`);

  removeFoldersOfEndedRuns(parent);

  expect(existsSync(killed)).toBe(false);
  expect(existsSync(running)).toBe(true);
  expect(existsSync(other)).toBe(true);
});

test("setup and teardown can run again in the same process", () => {
  const before = tmpdir();
  for (let round = 0; round < 2; round++) {
    removeFoldersOfEndedRuns();
    createRunFolder();
    const folder = tmpdir();
    expect(dirname(folder)).toBe(before);
    removeRunFolder();
    expect(existsSync(folder)).toBe(false);
    expect(tmpdir()).toBe(before);
  }
});
