import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

const NAME = /^pi-web-e2e-run-(\d+)-/;

function isRunning(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    // EPERM: it runs, as another user.
    return (error as NodeJS.ErrnoException).code === "EPERM";
  }
}

function remove(folder: string): void {
  try {
    // Programs that were just stopped may still write there.
    rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
  } catch (error) {
    console.warn(`[e2e] could not remove ${folder}: ${error}`);
  }
}

/** Removes what runs left in `parent` that were killed before they could do it themselves. */
export function removeFoldersOfEndedRuns(parent = tmpdir()): void {
  for (const name of readdirSync(parent)) {
    const pid = NAME.exec(name)?.[1];
    if (pid && !isRunning(Number(pid))) remove(join(parent, name));
  }
}

/**
 * Gives this run a temp folder of its own. Workers, browsers, the server and the stub pi
 * inherit TMPDIR, so that everything they leave there goes with the run.
 */
export function createRunFolder(): void {
  process.env.TMPDIR = mkdtempSync(join(tmpdir(), `pi-web-e2e-run-${process.pid}-`));
}

export function removeRunFolder(): void {
  if (NAME.exec(basename(tmpdir()))?.[1] === String(process.pid)) remove(tmpdir());
}
