// Heartbeat file that tells pi-web a session is running in a process pi-web
// does not own (a terminal pi, `pi -p`). pi-web reads
// <agentDir>/session-status/<session file name>: `running` with an updatedAt
// newer than its 10 s TTL lights the running indicator and makes web messages
// queue behind the run instead of writing into it.
// See docs/sequence-flows/live-reload.md and web-to-terminal.md.
//
// This file lives in a subdirectory without index.ts, so pi's extension
// discovery does not load it as an extension of its own.

import { mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

export const STATUS_HEARTBEAT_MS = 3_000;
// Files untouched this long belong to sessions whose process is gone.
export const STALE_STATUS_AFTER_MS = 60 * 60 * 1000;

export class SessionStatusHeartbeat {
  private timer?: ReturnType<typeof setInterval>;
  private sessionFile?: string;

  constructor(private readonly statusDir: string) {}

  /** agent_start: may fire again for a retry or continuation before settling. */
  running(sessionFile: string | undefined): void {
    this.clearTimer();
    if (this.sessionFile && this.sessionFile !== sessionFile) this.remove();
    this.sessionFile = sessionFile;
    if (!sessionFile) return;
    this.write("running");
    this.timer = setInterval(() => this.write("running"), STATUS_HEARTBEAT_MS);
    this.timer.unref?.();
  }

  /** agent_settled: pi will not continue on its own. agent_end is too early. */
  idle(): void {
    this.clearTimer();
    this.write("idle");
  }

  /** session_shutdown: quit, or a switch away from this session file. */
  close(): void {
    this.clearTimer();
    this.remove();
    this.sessionFile = undefined;
  }

  pruneStale(keepSessionFile: string | undefined, now = Date.now()): void {
    const keep = keepSessionFile ? basename(keepSessionFile) : undefined;
    let names: string[];
    try {
      names = readdirSync(this.statusDir);
    } catch {
      return;
    }
    for (const name of names) {
      if (name === keep || !name.endsWith(".jsonl")) continue;
      const path = join(this.statusDir, name);
      try {
        if (now - statSync(path).mtimeMs > STALE_STATUS_AFTER_MS) rmSync(path, { force: true });
      } catch {
        // Vanished or unreadable: nothing to prune.
      }
    }
  }

  private write(state: "running" | "idle"): void {
    if (!this.sessionFile) return;
    try {
      mkdirSync(this.statusDir, { recursive: true });
      writeFileSync(
        join(this.statusDir, basename(this.sessionFile)),
        JSON.stringify({
          sessionId: basename(this.sessionFile),
          sessionFile: this.sessionFile,
          state,
          updatedAt: new Date().toISOString(),
        }) + "\n",
      );
    } catch {
      // Best effort: a failed status write (ENOSPC, permissions) must never break the agent.
    }
  }

  private remove(): void {
    if (!this.sessionFile) return;
    rmSync(join(this.statusDir, basename(this.sessionFile)), { force: true });
  }

  private clearTimer(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }
}
