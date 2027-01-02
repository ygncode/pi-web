import type {
  ExtensionAPI,
  ExtensionCommandContext,
  ExtensionContext,
  ExecOptions,
} from "@earendil-works/pi-coding-agent";
import {
  Container,
  truncateToWidth,
  visibleWidth,
  type Focusable,
  type KeybindingsManager,
  type TUI,
} from "@earendil-works/pi-tui";
import { basename, delimiter, dirname, join } from "node:path";
import { stripVTControlCharacters } from "node:util";
import {
  accessSync,
  chmodSync,
  constants as fsConstants,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import {
  SYNC_COMMAND,
  TerminalLive,
  modelRestoreDone,
  rememberModelForSync,
  resendHeldPrompt,
  restoreModelAfterSync,
  restorePrompt,
  scanForeignEntries,
  lastSessionModel,
  noteSessionModel,
  startModelRestore,
  refuseInput,
} from "./lib/terminal-live.ts";
import {
  PACKAGE_NAMES,
  PACKAGE_ROOT,
  REPLACED_MESSAGE,
  describeProgramGap,
  findProgramGap,
  installProgram,
  isInstallerDenied,
  packageSource,
  packageVersion,
  registerOnce,
} from "./lib/program.ts";
import { SessionStatusHeartbeat } from "./lib/session-status.ts";
import { registerPreviewTool } from "./lib/preview-tool.ts";
import { runsWithoutPiWeb } from "./lib/kept-session.ts";
import { isRpcMode } from "./pi-ask.ts";

interface PiWebState {
  pid: number;
  port: string;
  host: string;
  tailscale: boolean;
  tailscaleUrl?: string;
  headless?: boolean;
  startedAt: string;
}

const HEADLESS_MESSAGE =
  "This pi-web is headless: it has no web pages. Open this machine from the pi-web it was added to.";

function agentDir(): string {
  const env = process.env["PI_CODING_AGENT_DIR"];
  if (env) return env;
  return `${homedir()}/.pi/agent`;
}

async function detectHostPort(
  pi: ExtensionAPI,
): Promise<{
  host: string;
  port: string;
  tailscale: boolean;
  tailscaleUrl?: string;
  headless?: boolean;
} | null> {
  // 1. Try pidfile (new path first, then old for migration compat)
  const candidates = [
    `${agentDir()}/pi-web/pi-web-state.json`,
    `${agentDir()}/pi-web-state.json`,
  ];
  for (const path of candidates) {
    try {
      const raw = readFileSync(path, "utf-8");
      const state: PiWebState = JSON.parse(raw);

      // Validate PID is still alive
      try {
        process.kill(state.pid, 0);
      } catch {
        continue;
      }

      return {
        host: state.host,
        port: state.port,
        tailscale: state.tailscale,
        tailscaleUrl: state.tailscaleUrl,
        headless: state.headless,
      };
    } catch {
      // try next candidate
    }
  }

  // 2. Process fallback (macOS / Linux)
  if (process.platform !== "win32") {
    try {
      const result = await pi.exec("pgrep", ["-a", "pi-web"]);
      const line = result.stdout.trim().split("\n")[0];
      if (line) {
        const parts = line.split(/\s+/);
        const args = parts.slice(1);
        let port = "31415";
        let host = "127.0.0.1";
        for (let i = 0; i < args.length; i++) {
          if ((args[i] === "-p" || args[i] === "--port") && args[i + 1]) {
            port = args[i + 1];
            i++;
          }
          if (args[i] === "--host" && args[i + 1]) {
            host = args[i + 1];
            i++;
          }
        }
        return { host, port, tailscale: isTailscaleHost(host) };
      }
    } catch {
      // fall through
    }
  }

  // 3. Default fallback
  return { host: "127.0.0.1", port: "31415", tailscale: false };
}

export function isTailscaleHost(host: string): boolean {
  const ip = host.split(":")[0];
  const parts = ip.split(".").map(Number);
  if (parts.length === 4) {
    return parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127;
  }
  return ip.toLowerCase().startsWith("fd7a:115c:a1e0");
}

function isExecutable(path: string): boolean {
  try {
    accessSync(path, fsConstants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function pathTailscaleBin(): string | null {
  const pathEnv = process.env["PATH"] || "";
  for (const dir of pathEnv.split(delimiter)) {
    if (!dir) continue;
    const candidate = join(dir, "tailscale");
    if (isExecutable(candidate)) return candidate;
  }
  return null;
}

function tailscaleBin(): string {
  // Prefer PATH first so user-selected CLI installs override fallback locations.
  const pathBin = pathTailscaleBin();
  if (pathBin) return pathBin;

  for (const p of [
    // DMG install paths (not in default PATH)
    "/Applications/Tailscale.app/Contents/MacOS/Tailscale",
    "/Applications/Tailscale.app/Contents/MacOS/tailscale",
    // Homebrew / system paths
    "/opt/homebrew/bin/tailscale",
    "/usr/local/bin/tailscale",
    "/usr/bin/tailscale",
  ]) {
    if (isExecutable(p)) return p;
  }
  return "tailscale"; // final fallback to PATH lookup
}

async function detectTailscaleHttpsUrl(
  pi: ExtensionAPI,
  port: string,
): Promise<string | null> {
  try {
    const result = await pi.exec(tailscaleBin(), ["status", "--json"], {
      timeout: 10_000,
    });
    const status = JSON.parse(result.stdout);
    if (status.BackendState && status.BackendState !== "Running") return null;
    const dnsName = String(status.Self?.DNSName || "").replace(/\.$/, "");
    if (!dnsName) return null;
    return `https://${dnsName}:${port}`;
  } catch {
    return null;
  }
}

export function isSSH(): boolean {
  return !!(
    process.env["SSH_TTY"] ||
    process.env["SSH_CONNECTION"] ||
    process.env["SSH_CLIENT"]
  );
}

export function openBrowser(pi: ExtensionAPI, url: string): Promise<void> {
  let cmd: string;
  let args: string[];
  switch (process.platform) {
    case "darwin":
      cmd = "open";
      args = [url];
      break;
    case "win32":
      cmd = "cmd";
      args = ["/c", "start", url];
      break;
    default:
      cmd = "xdg-open";
      args = [url];
      break;
  }
  return pi.exec(cmd, args).then(() => {});
}

async function healthCheck(host: string, port: string): Promise<boolean> {
  try {
    const res = await fetch(`http://${host}:${port}`, {
      // 1s was tight enough that a busy machine reported a healthy server as
      // down. A false negative here is expensive: it triggers service restarts.
      signal: AbortSignal.timeout(4000),
    });
    // 401/403 means pi-web is running with auth enabled.
    return res.ok || res.status === 401 || res.status === 403;
  } catch {
    return false;
  }
}

// windowsLauncher is the hidden startup launcher written by install.ps1; it
// loads ~/.config/pi-web/env and starts pi-web without a console window.
function windowsLauncher(): string {
  return join(homedir(), ".config", "pi-web", "pi-web-start.vbs");
}

// The services that may run pi-web: of its own installer, and of the setup command of
// the piremotecontrol website. See serviceNames in internal/app/service_status.go.
const SERVICES: Partial<Record<NodeJS.Platform, string[]>> = {
  linux: ["pi-web.service", "pi-remote-control.service"],
  darwin: ["com.pi-web", "com.piremotecontrol.pi-web"],
};

function launchAgent(label: string): string {
  return join(homedir(), "Library", "LaunchAgents", `${label}.plist`);
}

// The process that serves this agent folder, or 0.
function runningPid(): number {
  try {
    const { pid } = JSON.parse(readFileSync(`${agentDir()}/pi-web/pi-web-state.json`, "utf-8"));
    process.kill(pid, 0);
    return pid;
  } catch {
    return 0;
  }
}

/** The service to start, stop or restart: the one that runs pi-web, else the one there is. */
async function piWebService(pi: ExtensionAPI): Promise<string> {
  const names = SERVICES[process.platform];
  if (!names) {
    throw new Error("only macOS launchd and Linux systemd user services are supported");
  }
  const services = await Promise.all(
    names.map(async (name) => {
      if (process.platform === "darwin") {
        const { stdout } = await pi.exec("launchctl", ["list", name]);
        const pid = Number(/"PID" = (\d+);/.exec(stdout)?.[1] ?? 0);
        return { name, pid, exists: existsSync(launchAgent(name)) };
      }
      const { stdout } = await pi.exec("systemctl", ["--user", "show", name, "--property=MainPID,LoadState"]);
      const pid = Number(/^MainPID=(\d+)$/m.exec(stdout)?.[1] ?? 0);
      return { name, pid, exists: /^LoadState=loaded$/m.test(stdout) };
    }),
  );
  const [own, website] = services;
  const pid = runningPid();
  if (pid) {
    const service = services.find((candidate) => candidate.pid === pid);
    if (service) return service.name;
    const other = services.find((candidate) => candidate.pid);
    if (other) {
      throw new Error(`${other.name} runs another pi-web; use the way this one was started`);
    }
  }
  const usesWebsite = website.exists && (!own.exists || (website.pid && !own.pid));
  return usesWebsite ? website.name : own.name;
}

// startPiWeb must only ever *start* the service. It used to run
// `launchctl kickstart -k`, which SIGTERMs a running instance (pi-web exits 0
// on SIGTERM). This function is reached from the opportunistic load-time check
// that every pi process runs, so one transient health-check failure killed a
// healthy server, which then made every other concurrent check fail and kickstart
// too -- a self-sustaining restart storm. Killing is left to /pi-web restart.
async function startPiWeb(
  pi: ExtensionAPI,
  host = "127.0.0.1",
  port = "31415",
): Promise<void> {
  if (process.platform === "win32") {
    const launcher = windowsLauncher();
    if (!existsSync(launcher)) {
      throw new Error(
        `pi-web launcher not found; reinstall with: pi install ${packageSource()}`,
      );
    }
    await pi.exec("wscript.exe", [launcher]);
    return;
  }

  const service = await piWebService(pi);
  if (process.platform === "darwin") {
    await pi.exec("sh", [
      "-lc",
      `plist="$HOME/Library/LaunchAgents/${service}.plist"; if [ ! -f "$plist" ]; then exit 127; fi; ` +
        `launchctl bootstrap "gui/$(id -u)" "$plist" 2>/dev/null || launchctl load "$plist" 2>/dev/null || true; ` +
        // Something already bound to the port is not "not running"; leave it alone.
        `if nc -z '${host}' '${port}' 2>/dev/null; then exit 0; fi; ` +
        `launchctl start ${service} 2>/dev/null || true`,
    ]);
    return;
  }

  await pi.exec("systemctl", ["--user", "start", service]);
}

// On macOS, pkill leaves out what it was started from without -a: this pi can run in a
// terminal that is to end.
const pkillAll = () => (process.platform === "darwin" ? ["-a"] : []);

async function stopPiWeb(pi: ExtensionAPI): Promise<void> {
  if (process.platform === "win32") {
    // No service manager on Windows; the Run-key launcher only starts pi-web,
    // so stopping means killing the process directly (the pkill counterpart).
    await pi.exec("taskkill", ["/IM", "pi-web.exe", "/F"]).catch(() => {});
    return;
  }

  const service = await piWebService(pi);
  if (process.platform === "darwin") {
    await pi.exec("sh", [
      "-lc",
      `launchctl bootout "gui/$(id -u)/${service}" 2>/dev/null || launchctl stop ${service} 2>/dev/null || true`,
    ]);
  } else {
    await pi.exec("systemctl", ["--user", "stop", service]);
  }
  // Open terminals belong to a process of their own, so that they survive a restart.
  // Its command ends with this agent folder: another pi-web here can have one too.
  const folder = agentDir().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  await pi.exec("pkill", [...pkillAll(), "-u", String(process.getuid?.()), "-f", ` keep [^ ]+\\.sock ${folder}$`]).catch(() => {});
}

// pi-web reads ~/.config/pi-web/env itself. On macOS this only removes copies
// that older versions made; keep the script the same as in internal/app/update.go.
async function restartPiWeb(pi: ExtensionAPI): Promise<void> {
  if (process.platform === "win32") {
    await stopPiWeb(pi);
    await startPiWeb(pi);
    return;
  }

  const service = await piWebService(pi);
  if (process.platform === "darwin") {
    await pi.exec("sh", [
      "-lc",
      `label=${service}
plist="$HOME/Library/LaunchAgents/$label.plist"
if [ ! -f "$plist" ]; then exit 127; fi
/usr/libexec/PlistBuddy -c "Delete :EnvironmentVariables:PI_WEB_HEADLESS" "$plist" 2>/dev/null || true
if grep -q '^PI_WEB_TOKEN=.' "$HOME/.config/pi-web/env" 2>/dev/null; then
  /usr/libexec/PlistBuddy -c "Delete :EnvironmentVariables:PI_WEB_TOKEN" "$plist" 2>/dev/null || true
  launchctl unsetenv PI_WEB_TOKEN 2>/dev/null || true
fi
launchctl bootout "gui/$(id -u)" "$plist" 2>/dev/null || launchctl unload "$plist" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$plist" 2>/dev/null || launchctl load "$plist"
launchctl kickstart -k "gui/$(id -u)/$label" 2>/dev/null || launchctl start "$label"`,
    ]);
    return;
  }

  await pi.exec("systemctl", ["--user", "restart", service]);
}

async function ensurePiWebRunning(
  pi: ExtensionAPI,
  host: string,
  port: string,
): Promise<boolean> {
  if (await healthCheck(host, port)) return true;

  // Confirm before touching a service other processes may be using: concurrent
  // pi starts amplify a single slow response into restarts of a healthy server.
  await new Promise((resolve) => setTimeout(resolve, 1500));
  if (await healthCheck(host, port)) return true;

  try {
    await startPiWeb(pi, host, port);
  } catch {
    return false;
  }

  for (let i = 0; i < 10; i++) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    if (await healthCheck(host, port)) return true;
  }

  return false;
}

function piWebEnvPath(): string {
  return `${homedir()}/.config/pi-web/env`;
}

export function readPiWebToken(): string | null {
  // Check process.env first — allows PI_WEB_TOKEN=... pi-web ... usage
  const fromEnv = process.env["PI_WEB_TOKEN"];
  if (fromEnv) return fromEnv;

  try {
    const raw = readFileSync(piWebEnvPath(), "utf-8");
    const match = raw.match(/^PI_WEB_TOKEN=(.*)$/m);
    return match?.[1]?.trim() || null;
  } catch {
    return null;
  }
}

export function writePiWebToken(token: string): void {
  const path = piWebEnvPath();
  const dir = dirname(path);
  mkdirSync(dir, { recursive: true });
  chmodSync(dir, 0o700);

  let content = "";
  try {
    content = readFileSync(path, "utf-8");
  } catch {
    // file doesn't exist yet
  }

  if (/^PI_WEB_TOKEN=/m.test(content)) {
    content = content.replace(/^PI_WEB_TOKEN=.*$/m, `PI_WEB_TOKEN=${token}`);
  } else {
    const trimmed = content.trimEnd();
    content = `${trimmed ? `${trimmed}\n` : ""}PI_WEB_TOKEN=${token}\n`;
  }

  writeFileSync(path, content, { mode: 0o600 });
  chmodSync(path, 0o600);
}

export function withToken(url: string): string {
  const token = readPiWebToken();
  if (!token) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}token=${encodeURIComponent(token)}`;
}

export function cleanupPiWebNpmTemps(agentRoot = agentDir()): number {
  const scopeDir = join(agentRoot, "npm", "node_modules", "@ygncode");
  let removed = 0;
  try {
    for (const name of readdirSync(scopeDir)) {
      if (!name.startsWith(".pi-web-") && !name.startsWith(".pi-remote-")) continue;
      rmSync(join(scopeDir, name), { recursive: true, force: true });
      removed++;
    }
  } catch {
    // Package directory may not exist yet; nothing to clean.
  }
  return removed;
}

/**
 * The `pi remove` arguments for the pi package this extension was loaded from,
 * or null for any other copy, such as a source checkout.
 */
export function packageRemoveArgs(
  cwd: string,
  packageRoot = PACKAGE_ROOT,
  agentRoot = agentDir(),
): string[] | null {
  const isAt = (npmRoot: string, name: string) => {
    try {
      return (
        realpathSync(join(npmRoot, "node_modules", ...name.split("/"))) ===
        realpathSync(packageRoot)
      );
    } catch {
      return false;
    }
  };
  for (const name of PACKAGE_NAMES) {
    if (isAt(join(agentRoot, "npm"), name)) return ["remove", `npm:${name}`];
    if (isAt(join(cwd, ".pi", "npm"), name)) return ["remove", `npm:${name}`, "-l"];
  }
  return null;
}

/** Removes the other of the two packages, which has no program any more. Returns what stays. */
async function removeOtherPackage(pi: ExtensionAPI, cwd: string, own: string[]): Promise<string[]> {
  const left: string[] = [];
  for (const name of PACKAGE_NAMES.filter((name) => !own.includes(`npm:${name}`))) {
    for (const [npmRoot, flags] of [
      [join(agentDir(), "npm"), []],
      [join(cwd, ".pi", "npm"), ["-l"]],
    ] as const) {
      const folder = join(npmRoot, "node_modules", ...name.split("/"));
      if (!existsSync(folder)) continue;
      const args = ["remove", `npm:${name}`, ...flags];
      await pi.exec("pi", args);
      // pi also fails when only the entry in its settings was missing.
      if (existsSync(folder)) left.push(`pi ${args.join(" ")}`);
    }
  }
  return left;
}

// `pi remove` alone leaves pi-web running: npm has no uninstall scripts since
// version 7. So the uninstaller runs first, while the package still has it.
async function uninstallPiWeb(
  pi: ExtensionAPI,
  ctx: ExtensionCommandContext,
): Promise<void> {
  if (ctx.mode !== "tui") {
    ctx.ui.notify(
      "Run /pi-web uninstall in pi in a terminal: it stops pi-web and the sessions it is running.",
      "warning",
    );
    return;
  }
  const removeArgs = packageRemoveArgs(ctx.cwd);
  if (!removeArgs) {
    ctx.ui.notify(
      "This pi-web was not installed with `pi install`, so /pi-web uninstall does not remove it.",
      "warning",
    );
    return;
  }
  const confirmed = await ctx.ui.confirm(
    "Uninstall pi-web?",
    "This stops pi-web, the sessions it is running and its open terminals, and removes the program, its auto-start and the pi package. Your sessions, settings and token are kept.",
  );
  if (!confirmed) return;

  const uninstaller =
    process.platform === "win32"
      ? await pi.exec("powershell.exe", [
          "-NoProfile",
          "-ExecutionPolicy",
          "Bypass",
          "-File",
          join(PACKAGE_ROOT, "uninstall.ps1"),
        ])
      : // The package name tells uninstall.sh where the package put the binary.
        await pi.exec("env", [
          "npm_package_name=@ygncode/pi-web",
          "PI_WEB_TERMINALS_LATER=1",
          "bash",
          join(PACKAGE_ROOT, "uninstall.sh"),
        ]);
  if (uninstaller.code !== 0) {
    ctx.ui.notify(
      `Failed to uninstall pi-web: ${uninstaller.stderr.trim().slice(-500)}`,
      "error",
    );
    return;
  }
  const left = await removeOtherPackage(pi, ctx.cwd, removeArgs);
  const removed = await pi.exec("pi", removeArgs);
  // Only now: this pi can run in one of them, and ends with it.
  const terminals = /^terminals to end:(.+)$/m.exec(uninstaller.stdout)?.[1];
  if (terminals) {
    await pi.exec("pkill", [...pkillAll(), "-u", String(process.getuid?.()), "-f", "--", terminals]).catch(() => {});
  }
  if (removed.code !== 0) left.push(`pi ${removeArgs.join(" ")}`);
  if (left.length > 0) {
    ctx.ui.notify(
      `pi-web is stopped and removed, but not all of its pi package is: ${removed.stderr.trim().slice(-500)}\nTry: ${left.join(" && ")}`,
      "error",
    );
    return;
  }
  // What happened to a key for the website and to a Telegram bot. Nothing on a computer
  // without them.
  const aboutKeys = stripVTControlCharacters(`${uninstaller.stdout}\n${uninstaller.stderr}`)
    .split(/\r?\n/)
    .filter((line) => /piremotecontrol website|Telegram bot/.test(line))
    .map((line) => `\n${line.replace(/^\W+/, "")}`)
    .join("");
  ctx.ui.notify(
    `pi-web is uninstalled. Restart pi to drop its commands.${aboutKeys}`,
    "info",
  );
}

export function normalizeCommandArgs(args: unknown): string[] {
  if (Array.isArray(args)) return args.map(String);
  if (typeof args === "string")
    return args.trim() ? args.trim().split(/\s+/) : [];
  return [];
}

async function findPiWebBinary(pi: ExtensionAPI): Promise<string | null> {
  // 1. Local dev build (e.g. when working inside the pi-web repo).
  try {
    accessSync("./pi-web", fsConstants.X_OK);
    return "./pi-web";
  } catch {
    // not in cwd
  }

  // 2. Pi-managed install (may not be in PATH).
  const piBin = `${agentDir()}/bin/pi-web`;
  try {
    accessSync(piBin, fsConstants.X_OK);
    return piBin;
  } catch {
    // not found
  }

  // 3. Fall back to PATH lookup.
  try {
    const result = await pi.exec("which", ["pi-web"]);
    const bin = result.stdout.trim();
    if (bin) return bin;
  } catch {
    // not found in PATH
  }
  return null;
}

async function getPiWebVersion(pi: ExtensionAPI, bin: string): Promise<string> {
  for (const flag of ["-version", "--version"]) {
    try {
      const result = await pi.exec(bin, [flag]);
      const output = `${result.stdout || ""}\n${result.stderr || ""}`.trim();
      if (output) return output;
    } catch {
      // try the next spelling
    }
  }
  return "unknown";
}

async function ensureQrCode(
  pi: ExtensionAPI,
  ctx: ExtensionCommandContext,
): Promise<boolean> {
  // Already available?
  try {
    await import("qrcode");
    return true;
  } catch {
    // Not available, try to install
  }

  // Find the extension directory with a package.json that depends on qrcode
  const candidates = [
    `${homedir()}/.pi/agent/extensions/pi-web/`,
    `${homedir()}/.pi/agent/extensions/`,
    `${ctx.sessionManager.getCwd()}/.pi/extensions/`,
  ];

  let extDir: string | null = null;
  for (const dir of candidates) {
    try {
      const pkg = JSON.parse(readFileSync(`${dir}package.json`, "utf-8"));
      if (pkg.dependencies?.qrcode || pkg.devDependencies?.qrcode) {
        extDir = dir;
        break;
      }
    } catch {
      // continue
    }
  }

  if (!extDir) {
    return false;
  }

  ctx.ui.notify("Installing qrcode dependency...", "info");
  try {
    await pi.exec("npm", ["install"], { cwd: extDir } as ExecOptions);
    // Verify it works now
    await import("qrcode");
    return true;
  } catch {
    return false;
  }
}

class UrlOverlay extends Container implements Focusable {
  private _focused = false;

  constructor(
    private readonly tui: TUI,
    private readonly theme: ExtensionCommandContext["ui"]["theme"],
    private readonly keybindings: KeybindingsManager,
    private readonly title: string,
    private readonly message: string,
    private readonly url: string,
    private readonly onDismiss: () => void,
    private readonly extraLines: string[] = [],
  ) {
    super();
  }

  get focused(): boolean {
    return this._focused;
  }

  set focused(value: boolean) {
    this._focused = value;
  }

  handleInput(data: string): void {
    if (
      this.keybindings.matches(data, "tui.select.cancel") ||
      data === "\u001b"
    ) {
      this.onDismiss();
    }
  }

  private frameLine(content: string, innerWidth: number): string {
    const truncated = truncateToWidth(content, innerWidth, "");
    const padding = Math.max(0, innerWidth - visibleWidth(truncated));
    return `${this.theme.fg("borderMuted", "│")}${truncated}${" ".repeat(padding)}${this.theme.fg("borderMuted", "│")}`;
  }

  private borderLine(innerWidth: number, edge: "top" | "bottom"): string {
    const left = edge === "top" ? "┌" : "└";
    const right = edge === "top" ? "┐" : "┘";
    return this.theme.fg(
      "borderMuted",
      `${left}${"─".repeat(innerWidth)}${right}`,
    );
  }

  private wrapPlain(text: string, width: number): string[] {
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let line = "";
    for (const word of words) {
      if (!line) {
        line = word;
      } else if (visibleWidth(`${line} ${word}`) <= width) {
        line += ` ${word}`;
      } else {
        lines.push(line);
        line = word;
      }
    }
    if (line) lines.push(line);
    return lines.length ? lines : [""];
  }

  private wrapLong(text: string, width: number): string[] {
    const lines: string[] = [];
    for (let rest = text; rest.length > 0; ) {
      let end = Math.min(rest.length, width);
      while (end > 1 && visibleWidth(rest.slice(0, end)) > width) end--;
      lines.push(rest.slice(0, end));
      rest = rest.slice(end);
    }
    return lines.length ? lines : [""];
  }

  override render(width: number): string[] {
    const safeWidth = Math.max(40, width || 80);
    const dialogWidth = Math.max(
      64,
      Math.min(safeWidth - 4, Math.floor(safeWidth * 0.86)),
    );
    const innerWidth = Math.max(40, dialogWidth - 2);
    const urlLines = this.wrapLong(this.url, innerWidth);

    return [
      this.borderLine(innerWidth, "top"),
      this.frameLine(
        this.theme.fg("accent", this.theme.bold(` ${this.title} `)),
        innerWidth,
      ),
      this.frameLine(
        this.theme.fg("dim", "Esc closes · copy the URL below"),
        innerWidth,
      ),
      this.theme.fg("borderMuted", `├${"─".repeat(innerWidth)}┤`),
      ...this.wrapPlain(this.message, innerWidth).map((line) =>
        this.frameLine(line, innerWidth),
      ),
      ...(this.extraLines.length
        ? [
            this.frameLine("", innerWidth),
            ...this.extraLines.map((line) => this.frameLine(line, innerWidth)),
          ]
        : []),
      this.frameLine("", innerWidth),
      ...urlLines.map((line) =>
        this.frameLine(this.theme.fg("success", line), innerWidth),
      ),
      this.theme.fg("borderMuted", `├${"─".repeat(innerWidth)}┤`),
      this.frameLine(this.theme.fg("dim", "Press Esc to close."), innerWidth),
      this.borderLine(innerWidth, "bottom"),
    ];
  }
}

async function reportProgramGap(pi: ExtensionAPI, ctx: ExtensionContext): Promise<void> {
  const gap = await findProgramGap(pi);
  if (!gap) return;
  if (ctx.mode === "rpc") {
    // Shown above the message box in the browser.
    ctx.ui.setStatus("pi-web", `${describeProgramGap(gap)} Run /pi-web install in pi in a terminal.`);
  } else {
    ctx.ui.notify(`${describeProgramGap(gap)} Run /pi-web install to do it now.`, "warning");
  }
}

let activeUrlOverlayClose: (() => void) | null = null;

async function showUrlOverlay(
  ctx: ExtensionCommandContext,
  title: string,
  message: string,
  url: string,
  extraLines: string[] = [],
): Promise<void> {
  if (!ctx.hasUI) return;
  activeUrlOverlayClose?.();

  let closeOverlay: (() => void) | null = null;
  activeUrlOverlayClose = () => closeOverlay?.();

  void ctx.ui
    .custom<void>(
      async (tui, theme, keybindings, done) => {
        closeOverlay = () => {
          if (activeUrlOverlayClose) activeUrlOverlayClose = null;
          done();
        };
        const overlay = new UrlOverlay(
          tui,
          theme,
          keybindings,
          title,
          message,
          url,
          closeOverlay,
          extraLines,
        );
        overlay.focused = true;
        return overlay;
      },
      {
        overlay: true,
        overlayOptions: {
          width: "94%",
          minWidth: 72,
          maxHeight: "92%",
          anchor: "top-center",
          margin: { top: 2, left: 2, right: 2 },
        },
        onHandle: (handle) => handle.focus(),
      },
    )
    .catch(() => {
      if (activeUrlOverlayClose === closeOverlay) activeUrlOverlayClose = null;
    });
}

async function showRemoteAccess(
  pi: ExtensionAPI,
  ctx: ExtensionCommandContext,
): Promise<void> {
  const sessionFile = ctx.sessionManager.getSessionFile();
  if (!sessionFile) {
    ctx.ui.notify("Cannot view an in-memory session.", "error");
    return;
  }

  const detected = await detectHostPort(pi);
  if (!detected) {
    ctx.ui.notify(
      "Could not detect pi-web server. Start it with: pi-web -o",
      "error",
    );
    return;
  }

  const { host, port, tailscale, tailscaleUrl } = detected;
  if (!(await ensurePiWebRunning(pi, host, port))) {
    ctx.ui.notify(
      `pi-web not responding on ${host}:${port}. Start it with: pi-web -o`,
      "error",
    );
    return;
  }

  // Read again: pi-web may only have started just now.
  if ((await detectHostPort(pi))?.headless) {
    ctx.ui.notify(HEADLESS_MESSAGE, "info");
    return;
  }

  const detectedTailscaleUrl =
    tailscaleUrl || (await detectTailscaleHttpsUrl(pi, port));
  if (!tailscale && !detectedTailscaleUrl) {
    ctx.ui.notify(
      "Tailscale HTTPS is not available. Install/sign in to Tailscale and restart pi-web so it can run `tailscale serve`.",
      "error",
    );
    return;
  }

  const sessionId = basename(sessionFile);
  const baseUrl = detectedTailscaleUrl || `http://${host}:${port}`;
  const url = withToken(
    `${baseUrl}/session?id=${encodeURIComponent(sessionId)}`,
  );

  const hasQr = await ensureQrCode(pi, ctx);

  if (hasQr && ctx.hasUI) {
    try {
      const QRCode = await import("qrcode");
      const qrText = await QRCode.toString(url, { type: "utf8", margin: 0 });
      const qrLines = qrText.split("\n").filter((line) => line.length > 0);
      await showUrlOverlay(
        ctx,
        "Remote access via Tailscale",
        "Make sure your device is connected to Tailscale, then scan this QR code or open the URL:",
        url,
        qrLines,
      );
      ctx.ui.notify(
        "QR code shown. Make sure your device is connected to Tailscale.",
        "info",
      );
    } catch (qrErr) {
      ctx.ui.notify(
        `Failed to generate QR code: ${qrErr}. Open manually: ${url}`,
        "error",
      );
      await showUrlOverlay(
        ctx,
        "Remote access via Tailscale",
        "QR code generation failed. Make sure your device is connected to Tailscale, then open this URL:",
        url,
      );
    }
  } else {
    await showUrlOverlay(
      ctx,
      "Remote access via Tailscale",
      "QR code unavailable. Make sure your device is connected to Tailscale, then open this URL:",
      url,
    );
    ctx.ui.notify(
      `QR code unavailable. Make sure your device is connected to Tailscale, then open this URL: ${url}`,
      "warning",
    );
  }
}

/** pi-web's address as seen from this machine. Remote pi-web is not supported yet. */
export function localPiWebBaseUrl(host: string, port: string): string {
  const reachableHost = !host || host === "0.0.0.0" || host === "::" ? "127.0.0.1" : host;
  return `http://${reachableHost.includes(":") ? `[${reachableHost}]` : reachableHost}:${port}`;
}

export function terminalLiveDisabledByEnv(env: NodeJS.ProcessEnv = process.env): boolean {
  return /^(0|false|off|no)$/i.test(env["PI_WEB_TERMINAL_LIVE"]?.trim() ?? "");
}

export default function (pi: ExtensionAPI) {
  registerOnce(
    pi,
    registerPiWeb,
    () => pi.getCommands().some(({ name, source }) => name === "pi-web" && source === "extension"),
    (ctx) => {
      if (ctx.mode === "rpc") ctx.ui.setStatus("pi-remote", REPLACED_MESSAGE);
      else ctx.ui.notify(REPLACED_MESSAGE, "warning");
    },
  );
}

function registerPiWeb(pi: ExtensionAPI) {
  // Session auto-titling now lives in pi-web itself (see internal/server/
  // auto_title.go), gated by the /settings page, so the extension no longer
  // registers a title tool or input handler.

  // Start pi-web opportunistically when the extension loads so /remote works on a
  // fresh shell after `pi install npm:@ygncode/pi-web@beta`.
  void detectHostPort(pi)
    .then((detected) => {
      if (!detected) return;
      return ensurePiWebRunning(pi, detected.host, detected.port);
    })
    .catch(() => {
      // Keep startup quiet; /remote and /refresh show actionable errors if needed.
    });

  if (isRpcMode()) {
    registerPreviewTool(pi, async () => {
      const detected = await detectHostPort(pi);
      if (!detected) return null;
      return {
        baseUrl: localPiWebBaseUrl(detected.host, detected.port),
        token: readPiWebToken(),
      };
    });
  }

  // ── Live pi-web runs in the terminal ──────────────────────────────
  // Only the interactive TUI: pi-web's own `pi --mode rpc` worker loads this
  // extension too and must not subscribe to (or guard against) itself.
  pi.registerFlag("no-pi-web-live", {
    description: "Do not show pi-web runs live above the editor",
    type: "boolean",
    default: false,
  });

  // Not in rpc mode: pi-web tracks its own `pi --mode rpc` workers directly,
  // and a lagging `running` file after a web run would read as a terminal run
  // and park the next web message behind it.
  const statusHeartbeat = new SessionStatusHeartbeat(join(agentDir(), "session-status"));
  pi.on("agent_start", (_event, ctx) => {
    if (ctx.mode !== "rpc") statusHeartbeat.running(ctx.sessionManager.getSessionFile());
  });
  pi.on("agent_settled", () => statusHeartbeat.idle());

  let terminalLive: TerminalLive | undefined;

  pi.on("session_start", async (event, ctx) => {
    if (event.reason === "startup" || event.reason === "reload" || ctx.mode === "rpc") {
      // pi-web switches the session right after the start, and using the replaced
      // ctx throws. Uncaught, that ends pi. The new session reports again.
      void reportProgramGap(pi, ctx).catch(() => {});
    }
    statusHeartbeat.pruneStale(ctx.sessionManager.getSessionFile());
    terminalLive?.close();
    terminalLive = undefined;
    const sessionFile = ctx.sessionManager.getSessionFile();
    const currentModel = () =>
      ctx.model ? { provider: ctx.model.provider, id: ctx.model.id } : undefined;
    const restoreModel = (wanted: { provider: string; id: string }) =>
      restoreModelAfterSync({
        wanted,
        current: currentModel,
        registry: ctx.modelRegistry,
        setModel: (model) => pi.setModel(model),
      });
    if (sessionFile) {
      noteSessionModel(sessionFile, currentModel());
      startModelRestore(sessionFile, restoreModel);
    }
    if (ctx.mode !== "tui" || !sessionFile) return;
    const detected = await detectHostPort(pi);
    if (!detected) return;
    terminalLive = new TerminalLive({
      pi,
      ctx,
      sessionFile,
      baseUrl: localPiWebBaseUrl(detected.host, detected.port),
      token: readPiWebToken(),
      isKept: () => isKept(sessionFile),
      panelAllowed: !pi.getFlag("no-pi-web-live") && !terminalLiveDisabledByEnv(),
      ensureModel: async () => {
        // The model this session had before a sync replaced the runtime.
        const before = lastSessionModel(sessionFile);
        if (currentModel()?.provider !== "unknown" || !before) return true;
        return restoreModel(before);
      },
    });
    terminalLive.start();
    if (currentModel()?.provider === "unknown" && lastSessionModel(sessionFile)) {
      terminalLive.repairModelWhenQuiet();
    }
  });

  pi.on("session_shutdown", async () => {
    statusHeartbeat.close();
    terminalLive?.close();
    terminalLive = undefined;
  });

  const isKept = (sessionFile: string | undefined) => runsWithoutPiWeb(agentDir(), sessionFile);

  pi.on("input", async (event, ctx) => {
    if (ctx.mode !== "rpc" && event.source === "interactive" && !event.streamingBehavior && isKept(ctx.sessionManager.getSessionFile())) {
      return refuseInput(event, ctx);
    }
    if (!terminalLive) return { action: "continue" };
    return terminalLive.guardInput(event, ctx);
  });

  // Reloads the session file so entries pi-web (or another pi) appended join
  // this process's tree. pi never re-reads a loaded session, and replacing
  // it is only allowed from a command, so the controller triggers this via
  // sendUserMessage. A prompt deferred by the input guard is resent after.
  pi.registerCommand(SYNC_COMMAND, {
    description: "Reload this session from disk to pick up pi-web messages",
    handler: async (_args, ctx: ExtensionCommandContext) => {
      const sessionFile = ctx.sessionManager.getSessionFile();
      const pending = terminalLive?.takePendingPrompt();
      if (!sessionFile) return;
      if (!ctx.isIdle()) {
        if (pending) ctx.ui.setEditorText(pending.text);
        return;
      }
      const draft = ctx.hasUI ? ctx.ui.getEditorText() : "";
      // Restoring the model writes a model_change. With a held prompt the
      // terminal writes anyway, so restore at once; after an automatic sync
      // wait until pi-web has been quiet (repairModelWhenQuiet), and the
      // input guard restores it before the next typed prompt in any case.
      const model = ctx.model ? { provider: ctx.model.provider, id: ctx.model.id } : undefined;
      rememberModelForSync(sessionFile, pending ? model : undefined, model);
      let handedOver = false;
      try {
        const result = await ctx.switchSession(sessionFile, {
          // Must never throw: pi treats an error from withSession as a
          // failed resume and exits the whole terminal (process.exit(1)).
          withSession: async (replaced) => {
            handedOver = true;
            try {
              if (draft && !replaced.ui.getEditorText()) replaced.ui.setEditorText(draft);
              await modelRestoreDone(sessionFile);
              if (pending) await resendHeldPrompt(replaced, pending);
            } catch (error) {
              if (pending) {
                const message = error instanceof Error ? error.message : String(error);
                restorePrompt(replaced.ui, pending, `Could not send after syncing with pi-web: ${message}.`);
              }
            }
          },
        });
        if (result.cancelled && pending) {
          restorePrompt(ctx.ui, pending, "The pi-web sync was cancelled.");
        }
      } catch (error) {
        // Before the handover the old context is still live; after it the
        // resend already put the text back if it failed.
        if (pending && !handedOver) {
          const message = error instanceof Error ? error.message : String(error);
          restorePrompt(ctx.ui, pending, `The pi-web sync failed: ${message}.`);
        }
      }
    },
  });

  // ── /pi-web ───────────────────────────────────────────────────────
  pi.registerCommand("pi-web", {
    description: "Manage pi-web: status, token, start, stop, restart, remote, install, update, uninstall",

    handler: async (args, ctx: ExtensionCommandContext) => {
      const [subcommand = "status"] = normalizeCommandArgs(args);
      const bin = await findPiWebBinary(pi);
      const detected = await detectHostPort(pi);
      const host = detected?.host || "127.0.0.1";
      const port = detected?.port || "31415";
      const running = await healthCheck(host, port);
      const tailscaleUrl =
        detected?.tailscaleUrl ||
        (running ? await detectTailscaleHttpsUrl(pi, port) : null);

      if (
        subcommand === "help" ||
        subcommand === "--help" ||
        subcommand === "-h"
      ) {
        ctx.ui.notify(
          "Usage: /pi-web [status|version|path|token|set-token|start|stop|restart|remote|install|update|uninstall|help]",
          "info",
        );
        return;
      }

      if (subcommand === "path") {
        ctx.ui.notify(
          bin
            ? `pi-web binary: ${bin}`
            : "pi-web binary not found in PATH",
          bin ? "info" : "warning",
        );
        return;
      }

      if (subcommand === "version") {
        if (!bin) {
          ctx.ui.notify(
            "pi-web binary not found in ~/.pi/agent/bin or /usr/local/bin",
            "warning",
          );
          return;
        }
        ctx.ui.notify(
          `pi-web version: ${await getPiWebVersion(pi, bin)}`,
          "info",
        );
        return;
      }

      if (subcommand === "start") {
        if (running && detected?.headless) {
          ctx.ui.notify(`pi-web already running. ${HEADLESS_MESSAGE}`, "info");
          return;
        }
        if (running) {
          const lines = [`pi-web already running at ${withToken(`http://${host}:${port}`)}`];
          if (tailscaleUrl) lines.push(`remote: ${withToken(tailscaleUrl)}`);
          ctx.ui.notify(lines.join("\n"), "info");
          return;
        }
        try {
          await startPiWeb(pi, host, port);
          let started = false;
          for (let i = 0; i < 10; i++) {
            await new Promise((resolve) => setTimeout(resolve, 300));
            if (await healthCheck(host, port)) {
              started = true;
              break;
            }
          }
          if (started && (await detectHostPort(pi))?.headless) {
            ctx.ui.notify(`Started pi-web. ${HEADLESS_MESSAGE}`, "success");
            return;
          }
          const remoteURL = await detectTailscaleHttpsUrl(pi, port);
          const lines = [
            started
              ? `Started pi-web at ${withToken(`http://${host}:${port}`)}`
              : "Started pi-web; still waiting for health check.",
          ];
          if (remoteURL) lines.push(`remote: ${withToken(remoteURL)}`);
          ctx.ui.notify(lines.join("\n"), started ? "success" : "warning");
        } catch (err) {
          ctx.ui.notify(`Failed to start pi-web: ${err}`, "error");
        }
        return;
      }

      if (subcommand === "stop") {
        try {
          await stopPiWeb(pi);
          ctx.ui.notify("Stopped pi-web.", "success");
        } catch (err) {
          ctx.ui.notify(`Failed to stop pi-web: ${err}`, "error");
        }
        return;
      }

      if (subcommand === "restart") {
        try {
          await restartPiWeb(pi);
          let restarted = false;
          for (let i = 0; i < 10; i++) {
            await new Promise((resolve) => setTimeout(resolve, 300));
            if (await healthCheck(host, port)) {
              restarted = true;
              break;
            }
          }
          if (restarted && (await detectHostPort(pi))?.headless) {
            ctx.ui.notify(`Restarted pi-web. ${HEADLESS_MESSAGE}`, "success");
            return;
          }
          const remoteURL = await detectTailscaleHttpsUrl(pi, port);
          const lines = [
            restarted
              ? `Restarted pi-web at ${withToken(`http://${host}:${port}`)}`
              : "Restarted pi-web; still waiting for health check.",
          ];
          if (remoteURL) lines.push(`remote: ${withToken(remoteURL)}`);
          ctx.ui.notify(lines.join("\n"), restarted ? "success" : "warning");
        } catch (err) {
          ctx.ui.notify(`Failed to restart pi-web: ${err}`, "error");
        }
        return;
      }

      if (subcommand === "token") {
        const token = readPiWebToken();
        if (token) {
          ctx.ui.notify(`Current token: ${token}`, "info");
        } else {
          ctx.ui.notify(
            "No token set. Use /pi-web set-token <token> to create one.",
            "warning",
          );
        }
        return;
      }

      if (subcommand === "set-token") {
        const [, newToken] = normalizeCommandArgs(args);
        if (!newToken) {
          ctx.ui.notify(
            "Usage: /pi-web set-token <token>",
            "warning",
          );
          return;
        }
        writePiWebToken(newToken);
        ctx.ui.notify(
          `Token updated. Restart pi-web for the change to take effect: /pi-web restart`,
          "success",
        );
        return;
      }

      if (subcommand === "remote") {
        await showRemoteAccess(pi, ctx);
        return;
      }

      if (subcommand === "install") {
        if (ctx.mode === "rpc") {
          ctx.ui.notify("Run /pi-web install in pi in a terminal: it restarts pi-web.", "warning");
          return;
        }
        const gap = await findProgramGap(pi);
        if (!gap) {
          ctx.ui.notify("Nothing to install: the pi-web program is up to date, or not from this pi package.", "info");
          return;
        }
        if (gap.installed && ctx.hasUI) {
          const confirmed = await ctx.ui.confirm(
            `Update pi-web to ${gap.wanted}?`,
            "This restarts pi-web. Where a service of systemd or launchd runs it, running sessions and terminals go on. Elsewhere they stop, and programs that they started in the background may end too.",
          );
          if (!confirmed) return;
        }
        ctx.ui.notify(`Installing pi-web ${gap.wanted}...`, "info");
        try {
          await installProgram(pi);
          const detected = await detectHostPort(pi);
          if (detected && (await healthCheck(detected.host, detected.port))) {
            ctx.ui.notify(`pi-web ${gap.wanted} is installed. Open it with /web.`, "info");
          } else {
            ctx.ui.notify(`pi-web ${gap.wanted} is installed, but it does not answer. Try /pi-web start.`, "warning");
          }
        } catch (err) {
          ctx.ui.notify(`Failed to install pi-web: ${err}`, "error");
        }
        return;
      }

      if (subcommand === "update") {
        try {
          const cleaned = cleanupPiWebNpmTemps();
          ctx.ui.notify(
            cleaned > 0
              ? `Cleaned ${cleaned} stale npm temp dir(s). Updating pi-web package...`
              : "Updating pi-web package...",
            "info",
          );
          const updated = await pi.exec("pi", ["install", packageSource()]);
          if (updated.code !== 0) throw new Error(updated.stderr.trim().slice(-500));
          // `pi install` also succeeds when npm blocked the package's installer.
          const name = packageSource().slice("npm:".length, -"@beta".length);
          const packageRoot = join(agentDir(), "npm", "node_modules", ...name.split("/"));
          const gap = await findProgramGap(pi, packageRoot);
          if (gap && isInstallerDenied(packageRoot)) {
            throw new Error(`${describeProgramGap(gap)} Your allowScripts setting denies it; /pi-web install runs it anyway.`);
          }
          if (gap) {
            ctx.ui.notify(`Installing pi-web ${packageVersion(packageRoot)}...`, "info");
            await installProgram(pi, packageRoot);
          }
          try {
            await restartPiWeb(pi);
          } catch {
            // Package update may still have succeeded even if the service is not installed/running.
          }
          ctx.ui.notify(
            "pi-web updated. Reloading pi extensions...",
            "success",
          );
          await ctx.reload();
          return;
        } catch (err) {
          ctx.ui.notify(
            `Failed to update pi-web: ${err}\nTry: rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-{web,remote}-* && pi install ${packageSource()}`,
            "error",
          );
        }
        return;
      }

      if (subcommand === "uninstall") {
        await uninstallPiWeb(pi, ctx);
        return;
      }

      if (subcommand !== "status") {
        ctx.ui.notify(
          `Unknown /pi-web command: ${subcommand}. Usage: /pi-web [status|version|path|token|set-token|start|stop|restart|remote|install|update|uninstall|help]`,
          "warning",
        );
        return;
      }

      const lines = [
        `binary: ${bin || "not found (~/.pi/agent/bin/pi-web, /usr/local/bin/pi-web)"}`,
        `status: ${running ? "running" : "not responding"}`,
      ];
      if (detected?.headless) {
        lines.push(`port: ${port}`);
        if (tailscaleUrl) lines.push(`address for another pi-web: ${tailscaleUrl}`);
        lines.push(HEADLESS_MESSAGE);
        ctx.ui.notify(lines.join("\n"), running ? "info" : "warning");
        return;
      }
      lines.push(
        `local: ${withToken(`http://${host}:${port}`)}`,
      );
      if (tailscaleUrl) lines.push(`remote: ${withToken(tailscaleUrl)}`);
      if (detected?.tailscaleUrl && detected.tailscaleUrl !== tailscaleUrl)
        lines.push(`state remote: ${withToken(detected.tailscaleUrl)}`);
      ctx.ui.notify(lines.join("\n"), running ? "info" : "warning");
    },
  });

  // ── /web ─────────────────────────────────────────────────────────
  pi.registerCommand("web", {
    description: "Open current session in browser",
    handler: async (_args, ctx: ExtensionCommandContext) => {
      const sessionFile = ctx.sessionManager.getSessionFile();
      if (!sessionFile) {
        ctx.ui.notify("Cannot view an in-memory session.", "error");
        return;
      }

      const detected = await detectHostPort(pi);
      if (!detected) {
        ctx.ui.notify(
          "Could not detect pi-web server. Start it with: pi-web -o",
          "error",
        );
        return;
      }

      let { host, port, tailscaleUrl } = detected;
      if (!(await ensurePiWebRunning(pi, host, port))) {
        ctx.ui.notify(
          `pi-web not responding on ${host}:${port}. Start it with: pi-web -o`,
          "error",
        );
        return;
      }

      // Re-read state after startup — auto-start may have changed host/port
      // or tailscale serve may now be available.
      const refreshed = await detectHostPort(pi);
      if (refreshed) {
        host = refreshed.host;
        port = refreshed.port;
        tailscaleUrl = refreshed.tailscaleUrl || tailscaleUrl;
      }
      if (refreshed?.headless) {
        ctx.ui.notify(HEADLESS_MESSAGE, "info");
        return;
      }
      if (!tailscaleUrl) {
        tailscaleUrl = await detectTailscaleHttpsUrl(pi, port) || undefined;
      }

      const sessionId = basename(sessionFile);
      const baseUrl = tailscaleUrl || `http://${host}:${port}`;
      const url = withToken(
        `${baseUrl}/session?id=${encodeURIComponent(sessionId)}`,
      );

      const inSSH = isSSH();
      ctx.ui.notify(
        `Session URL: ${url}`,
        "info",
      );

      if (inSSH) {
        ctx.ui.notify(
          "Running over SSH — skipping browser open. Use the URL above.",
          "info",
        );
        return;
      }

      try {
        await openBrowser(pi, url);
      } catch {
        ctx.ui.notify(
          `Failed to open browser. Open manually: ${url}`,
          "warning",
        );
      }
    },
  });

  // ── /remote ───────────────────────────────────────────────────────
  pi.registerCommand("remote", {
    description: "Show QR code for remote Tailscale access",
    handler: async (_args, ctx: ExtensionCommandContext) => {
      await showRemoteAccess(pi, ctx);
    },
  });

  // ── /refresh ──────────────────────────────────────────────────────
  pi.registerCommand("refresh", {
    description: "Sync pi-web-written messages back into this session",
    handler: async (_args, ctx: ExtensionCommandContext) => {
      const sessionFile = ctx.sessionManager.getSessionFile();
      if (!sessionFile) {
        ctx.ui.notify("Cannot refresh an in-memory session.", "error");
        return;
      }

      const foreign = scanForeignEntries(sessionFile, 0, (id) =>
        Boolean(ctx.sessionManager.getEntry(id)),
      ).foreignIds;
      if (foreign.length === 0) {
        ctx.ui.notify("Session is up to date.", "info");
        return;
      }
      ctx.ui.notify(
        `pi-web added ${foreign.length} new entr${foreign.length === 1 ? "y" : "ies"}. Reloading session...`,
        "info",
      );
      await ctx.switchSession(sessionFile);
    },
  });
}
