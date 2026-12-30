import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

// The pi package holds this extension and an installer for the pi-web program.
// npm 12 does not run the installer by default, so the package can be there
// without the program, or with an older one.

export const PACKAGE_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

// Both have this extension. pi-remote is for a computer that is used through the
// piremotecontrol website.
const PI_WEB = "@ygncode/pi-web";
const PI_REMOTE = "@ygncode/pi-remote";
export const PACKAGE_NAMES = [PI_WEB, PI_REMOTE];

/** Which of the two is installed at packageRoot, or null for a source checkout. */
function installedName(packageRoot: string): string | null {
  return (
    PACKAGE_NAMES.find((name) => packageRoot.endsWith(join(sep, "node_modules", ...name.split("/")))) ?? null
  );
}

/** What to give `pi install`, so that an update keeps the package it came from. */
export function packageSource(packageRoot = PACKAGE_ROOT): string {
  return `npm:${installedName(packageRoot) ?? PI_WEB}@beta`;
}

export const REPLACED_MESSAGE =
  `pi has both ${PI_WEB} and ${PI_REMOTE}. pi-web has everything of pi-remote, so only pi-web is used. ` +
  `Remove the other one: pi remove npm:${PI_REMOTE}`;

/**
 * Registers an extension of this package. pi does not start when two extensions have the
 * same tool or flag, and it loads pi-remote before the packages of a project. So pi-remote
 * waits until all are loaded, and leaves it to pi-web when `isThere` finds it. It is
 * pi-remote that waits, because older pi-webs do not know it. It has no flags: pi wants
 * them earlier.
 */
export function registerOnce(
  pi: ExtensionAPI,
  register: (pi: ExtensionAPI) => void,
  isThere: () => boolean,
  whenThere?: (ctx: ExtensionContext) => void,
  packageRoot = PACKAGE_ROOT,
): void {
  if (installedName(packageRoot) !== PI_REMOTE) return register(pi);
  let isDone = false;
  pi.on("session_start", async (event, ctx) => {
    if (isDone) return;
    isDone = true;
    if (isThere()) return whenThere?.(ctx);
    // pi calls handlers that are added now only from the next event on.
    const starting: ((event: unknown, ctx: ExtensionContext) => unknown)[] = [];
    register({
      ...pi,
      registerFlag: () => {},
      on: (name: string, handler: (typeof starting)[number]) => {
        if (name === "session_start") starting.push(handler);
        return (pi.on as (name: string, handler: unknown) => unknown)(name, handler);
      },
    } as unknown as ExtensionAPI);
    for (const handler of starting) await handler(event, ctx);
  });
}

/** Where the package's installer puts the program. */
export function programPath(): string {
  const dir = process.env["PI_WEB_INSTALL_DIR"] || join(homedir(), ".pi", "agent", "bin");
  return join(dir, process.platform === "win32" ? "pi-web.exe" : "pi-web");
}

export function packageVersion(packageRoot: string): string {
  return JSON.parse(readFileSync(join(packageRoot, "package.json"), "utf-8")).version;
}

/** Whether release `a` is older than release `b`. False for anything else, such as a source build. */
export function isOlderRelease(a: string, b: string): boolean {
  const parse = (version: string) => {
    const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-[a-z]+\.(\d+))?$/.exec(version);
    // A release without a suffix comes after its prereleases.
    return match?.slice(1).map((part) => (part === undefined ? Infinity : Number(part)));
  };
  const [left, right] = [parse(a), parse(b)];
  if (!left || !right) return false;
  const differs = left.findIndex((part, i) => part !== right[i]);
  return differs >= 0 && left[differs] < right[differs];
}

export interface ProgramGap {
  wanted: string;
  /** Empty when there is no program. */
  installed: string;
}

/** What the program lacks compared with the package, or null when nothing. */
export async function findProgramGap(
  pi: ExtensionAPI,
  packageRoot = PACKAGE_ROOT,
): Promise<ProgramGap | null> {
  // A source checkout is no package.
  if (!installedName(packageRoot)) return null;
  const wanted = packageVersion(packageRoot);
  if (!existsSync(programPath())) {
    // The website's setup command puts it into the agent folder it was run with.
    const agentDir = process.env["PI_CODING_AGENT_DIR"];
    if (agentDir && existsSync(join(agentDir, "bin", "pi-web"))) return null;
    // Installed without the package, and updated that way.
    const other = await pi.exec(process.platform === "win32" ? "where" : "which", ["pi-web"]);
    return other.stdout.trim() ? null : { wanted, installed: "" };
  }
  const installed = (await pi.exec(programPath(), ["-version"])).stdout.trim();
  return isOlderRelease(installed, wanted) ? { wanted, installed: installed.replace(/^v/, "") } : null;
}

/** Whether the user told npm never to run this installer (`npm install-scripts deny`). */
export function isInstallerDenied(packageRoot: string): boolean {
  const npmProject = join(packageRoot, "..", "..", "..", "package.json");
  const { allowScripts = {} } = JSON.parse(readFileSync(npmProject, "utf-8"));
  return ["", "@*", `@${packageVersion(packageRoot)}`].some(
    (version) => allowScripts[`${installedName(packageRoot)}${version}`] === false,
  );
}

export function describeProgramGap({ wanted, installed }: ProgramGap): string {
  return installed
    ? `The pi-web package is ${wanted}, but its program is still ${installed}: npm did not run the installer.`
    : "The pi-web program is not installed: npm did not run its installer.";
}

/** Runs the package's installer and throws unless the program is there afterwards. */
export async function installProgram(pi: ExtensionAPI, packageRoot = PACKAGE_ROOT): Promise<void> {
  const result = await pi.exec("node", [join(packageRoot, "scripts", "run-lifecycle.mjs")]);
  if (result.code !== 0) throw new Error((result.stderr || result.stdout).trim().slice(-500));
  const gap = await findProgramGap(pi, packageRoot);
  if (gap) throw new Error(describeProgramGap(gap));
}
