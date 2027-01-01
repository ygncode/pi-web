// While pi-web is down or restarts, a pi of it can go on (docs/architecture/
// running-sessions.md). Its keeper then writes a file for the session every 3 seconds, so
// that a pi in a terminal does not write to it at the same time. pi-web cannot be asked.

import { readFileSync, statSync } from "node:fs";
import { basename, join } from "node:path";

const COUNTS_MS = 10_000;

export function runsWithoutPiWeb(agentDir: string, sessionFile: string | undefined, now = Date.now()): boolean {
  if (!sessionFile) return false;
  const sign = join(agentDir, "pi-web", "running", basename(sessionFile));
  try {
    if (Math.abs(now - statSync(sign).mtimeMs) >= COUNTS_MS) return false;
    return JSON.parse(readFileSync(sign, "utf8")).pid !== process.pid;
  } catch {
    return false; // no such file
  }
}
