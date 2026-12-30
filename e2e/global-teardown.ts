import { existsSync, readFileSync, rmSync } from "node:fs";
import { STATE_FILE, type ServerState } from "./lib/paths";
import { removeRunFolder } from "./lib/run-folder";
import { stopServer } from "./lib/server";

export default async function globalTeardown() {
  try {
    if (!existsSync(STATE_FILE)) return;
    const state: ServerState = JSON.parse(readFileSync(STATE_FILE, "utf8"));
    stopServer(state.pid);
    rmSync(state.agentDir, { recursive: true, force: true });
  } finally {
    rmSync(STATE_FILE, { force: true });
    removeRunFolder();
  }
}
