import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { REMOTE_TOKEN } from "./machines";

export const OLD_VERSION = "v0.0.1-beta.44";
export const NEW_VERSION = "0.0.1-beta.99";

/**
 * Answers what a hub asks of a pi-web while updating it, like beta.44 does, but
 * installs nothing. The test binary has one version, so a real server could not
 * come back with a newer one. e2e/machine-update/run.mjs uses real releases.
 */
export class UpdatableMachine {
  version = OLD_VERSION;
  running: string[] = [];
  /** Left out of its answers while undefined, as by versions without a terminal. */
  terminals: string[] | undefined;
  /** Answered instead of installing. */
  installError = "";
  /** Restarts end here instead of coming back. */
  staysDown = false;
  /** Every install and restart asked for, in order. */
  writes: string[] = [];
  onInstall: () => void | Promise<void> = () => {};

  private pid = 100;
  private down = false;
  private server = createServer(async (req, res) => {
    const answer = (status: number, body: unknown) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(body));
    };
    if (this.down) return answer(502, {});
    if (req.headers.authorization !== `Bearer ${REMOTE_TOKEN}`) return answer(401, {});
    switch (req.url) {
      case "/api/machine-info":
        return answer(200, { apiVersion: 1, version: this.version, hostname: this.name, piReady: true });
      case "/api/version":
      case "/api/check-update":
        return answer(200, {
          current: this.version,
          latest: NEW_VERSION,
          hasUpdate: this.version === OLD_VERSION,
          isDev: false,
        });
      case "/api/metrics":
        return answer(200, {
          process: { pid: this.pid, uptime_s: 1000 },
          workers: this.running.map((id) => ({ session_id: id, state: "running" })),
          terminals: this.terminals,
        });
      case "/api/update":
        this.writes.push("install");
        await this.onInstall();
        return this.installError
          ? answer(500, { error: this.installError })
          : answer(200, { status: "updated", needsRestart: true });
      case "/api/restart":
        this.writes.push("restart");
        answer(200, { status: "restarting" });
        this.down = true;
        if (!this.staysDown) {
          setTimeout(() => {
            this.down = false;
            this.pid++;
            this.running = [];
            this.terminals = [];
            this.version = `v${NEW_VERSION}`;
          }, 500);
        }
        return;
      default:
        return answer(404, {});
    }
  });

  constructor(readonly name: string) {}

  /** Returns its URL. */
  async start(): Promise<string> {
    await new Promise<void>((resolve) => this.server.listen(0, "127.0.0.1", resolve));
    return `http://127.0.0.1:${(this.server.address() as AddressInfo).port}`;
  }

  stop(): void {
    this.server.closeAllConnections();
    this.server.close();
  }
}
