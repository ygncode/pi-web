import { mkdirSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, type Page } from "@playwright/test";
import { releasePort, startServer, stopServerAndWait, type ServerOptions, type StartedServer } from "./server";
import { buildSession } from "./sessions";
import { isMobileLayout } from "./test";

/** A hub and a remote on this computer, each with its own agent dir and token. */
export const HUB_TOKEN = "e2e-hub-token";
export const REMOTE_TOKEN = "e2e-remote-token";
export const REMOTE_ID = "pirc";
/** Gives the remote's stub pi a model; without one its status is "pi_not_ready". */
export const REMOTE_ENV = { STUB_PI_MODELS: "1" };

export interface TwoMachines {
  hub: StartedServer;
  remote: StartedServer;
}

const quietSettings = {
  "pi-web:v1:cat:enabled": "false",
  "pi-web:v1:auto-title:enabled": "false",
  "pi-web:v1:greetings:enabled": "false",
};

/** Calls a server directly, without a browser or a proxy in between. */
export async function api(
  server: StartedServer,
  token: string,
  path: string,
  init: { method?: string; body?: unknown } = {},
): Promise<Response> {
  return fetch(server.baseURL + path, {
    method: init.method ?? (init.body === undefined ? "GET" : "POST"),
    headers: {
      Accept: "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(init.body !== undefined && { "Content-Type": "application/json" }),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
}

export async function startQuietServer(
  name: string,
  options: ServerOptions = {},
): Promise<StartedServer> {
  const server = await startServer(name, { withFixtures: false, ...options });
  const saved = await api(server, options.token ?? "", "/api/settings", {
    body: { settings: quietSettings },
  });
  if (!saved.ok) throw new Error(`POST /api/settings: HTTP ${saved.status}`);
  return server;
}

export async function startTwoMachines(
  name: string,
  prepare: { hub?: (sessionsDir: string) => void; remote?: (sessionsDir: string) => void } = {},
  env: { hub?: Record<string, string>; remote?: Record<string, string> } = {},
): Promise<TwoMachines> {
  const [hub, remote] = await Promise.allSettled([
    startQuietServer(`agent-${name}-hub`, {
      token: HUB_TOKEN,
      env: { PI_WEB_MACHINES_ALLOW_LOOPBACK: "1", ...env.hub },
      prepare: prepare.hub,
    }),
    startQuietServer(`agent-${name}-remote`, {
      token: REMOTE_TOKEN,
      env: { ...REMOTE_ENV, ...env.remote },
      prepare: prepare.remote,
    }),
  ]);
  if (hub.status === "fulfilled" && remote.status === "fulfilled") {
    return { hub: hub.value, remote: remote.value };
  }
  for (const server of [hub, remote]) {
    if (server.status === "fulfilled") await removeServer(server.value);
  }
  throw hub.status === "rejected" ? hub.reason : (remote as PromiseRejectedResult).reason;
}

/** Stops both servers at once. Takes undefined, for when starting them failed. */
export async function removeTwoMachines(machines: TwoMachines | undefined): Promise<void> {
  await Promise.all([removeServer(machines?.hub), removeServer(machines?.remote)]);
}

export async function removeServer(server: StartedServer | undefined): Promise<void> {
  if (!server) return;
  await stopServerAndWait(server);
  releasePort(server);
  rmSync(server.agentDir, { recursive: true, force: true });
}

/** Adds the remote through the hub's API, for specs that are not about the form. */
export async function addRemote(
  { hub, remote }: TwoMachines,
  token = REMOTE_TOKEN,
): Promise<string> {
  const saved = await api(hub, HUB_TOKEN, "/api/machines", {
    body: { name: REMOTE_ID, url: remote.baseURL, token },
  });
  const machine = await saved.json();
  expect(saved.ok, JSON.stringify(machine)).toBe(true);
  return machine.id;
}

/** Signs the browser in to the hub. The browser never gets the remote's token. */
export async function signIn(page: Page, server: StartedServer, token = HUB_TOKEN): Promise<void> {
  const response = await page
    .context()
    .request.get(`${server.baseURL}/?token=${token}`, { maxRedirects: 0 });
  expect(response.status()).toBe(302);
}

/**
 * Writes an idle session in `cwd`, titled by its first prompt. Returns its id.
 * Give two machines the same `entries` for sessions that also share entry ids:
 * a fork or label sent to the wrong machine then succeeds there and is noticed.
 */
export function seedSession(
  sessionsDir: string,
  id: string,
  cwd: string,
  title: string,
  sharedEntries: unknown[] = buildSession({ cwd }).entries,
): string {
  const entries = structuredClone(sharedEntries);
  const firstPrompt = entries[3] as { message: { content: { text: string }[] } };
  firstPrompt.message.content[0].text = title;
  const dir = join(sessionsDir, `--${cwd.replace(/^\//, "").replaceAll("/", "-")}--`);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, id);
  writeFileSync(file, entries.map((entry) => JSON.stringify(entry)).join("\n") + "\n");
  const minuteAgo = new Date(Date.now() - 60_000);
  utimesSync(file, minuteAgo, minuteAgo);
  return id;
}

/**
 * Writes a session whose content tries to run script in the page showing it.
 * Each payload that runs adds its name to `window.pwned`.
 */
export function seedHostileSession(sessionsDir: string, id: string, cwd: string): string {
  seedSession(sessionsDir, id, cwd, "Hostile session");
  const file = join(sessionsDir, `--${cwd.replace(/^\//, "").replaceAll("/", "-")}--`, id);
  const run = (name: string) => `(window.pwned=window.pwned||[]).push('${name}')`;
  const image = (name: string) => `<img src=/nope onerror="${run(name)}">`;
  const parentId = JSON.parse(readFileSync(file, "utf8").trim().split("\n").at(-1)!).id;
  const timestamp = new Date().toISOString();
  const message = (entryId: string, parent: string, body: object) => ({
    type: "message",
    id: entryId,
    parentId: parent,
    timestamp,
    message: { timestamp: Date.now(), ...body },
  });
  const text = [
    image("raw-html"),
    `![x](</nope" onerror="${run("image-url")}" x=">)`,
    "[tab link](<java\tscript:void(0)>)",
    "End of hostile text",
  ].join("\n\n");
  const entries = [
    message("hostile-text", parentId, { role: "assistant", content: [{ type: "text", text }] }),
    message("hostile-tool", "hostile-text", {
      role: "toolResult",
      toolCallId: "missing",
      toolName: image("tool-name"),
      content: [{ type: "text", text: "done" }],
    }),
  ];
  writeFileSync(file, entries.map((entry) => JSON.stringify(entry)).join("\n") + "\n", {
    flag: "a",
  });
  return id;
}

/** Starts a run without a browser. Stub pi markers such as [[steps:N:MS]] work. */
export async function startRun(
  server: StartedServer,
  token: string,
  sessionId: string,
  message: string,
): Promise<void> {
  const body = new FormData();
  body.set("message", message);
  const response = await fetch(`${server.baseURL}/api/chat?id=${sessionId}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body,
  });
  expect(response.ok, await response.text()).toBe(true);
}

/** Every session file of a server with its content, to prove nothing was written. */
export function sessionFiles(server: StartedServer): Record<string, string> {
  const files: Record<string, string> = {};
  for (const file of readdirSync(server.sessionsDir, { recursive: true, encoding: "utf8" }).sort()) {
    if (!file.endsWith(".jsonl")) continue;
    try {
      files[file] = readFileSync(join(server.sessionsDir, file), "utf8");
    } catch (err) {
      // The server can delete a file between the listing and the read.
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    }
  }
  return files;
}

/** Loads pages with the "All machines" view off. Call it before page.goto(). */
export async function showOneMachine(page: Page): Promise<void> {
  await page.addInitScript(() => localStorage.setItem("pi-web:v1:machines:all-view", "false"));
}

/** Records the page's event streams for openStreams(). Call it before page.goto(). */
export async function watchStreams(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const streams: EventSource[] = [];
    const peak: string[] = [];
    window.EventSource = class extends EventSource {
      constructor(url: string | URL, options?: EventSourceInit) {
        super(url, options);
        streams.push(this);
        const open = streams.filter((stream) => stream.readyState !== EventSource.CLOSED);
        if (open.length > peak.length) peak.splice(0, peak.length, ...open.map(({ url }) => url));
      }
    };
    Object.assign(window, { e2eStreams: streams, e2eStreamPeak: peak });
  });
}

/** The most event streams the page ever held at once, however briefly. */
export async function streamPeak(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    (window as unknown as { e2eStreamPeak: string[] }).e2eStreamPeak.map(
      (url) => new URL(url).pathname + new URL(url).search,
    ),
  );
}

/** Marks the loaded page. The returned check fails if it was loaded again since. */
export async function watchReloads(page: Page): Promise<() => Promise<void>> {
  const documents: string[] = [];
  page.on("request", (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
      documents.push(request.url());
    }
  });
  await page.evaluate(() => void Object.assign(window, { e2eSamePage: true }));
  return async () => {
    expect(documents, "documents loaded").toEqual([]);
    expect(await page.evaluate(() => "e2eSamePage" in window), "same page").toBe(true);
  };
}

/** Path and query of every event stream the page holds; each takes a connection. */
export async function openStreams(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    (window as unknown as { e2eStreams: EventSource[] }).e2eStreams
      .filter((stream) => stream.readyState !== EventSource.CLOSED)
      .map((stream) => new URL(stream.url).pathname + new URL(stream.url).search)
      .sort(),
  );
}

// ── Page elements ──────────────────────────────────────────────────────────

/** The one in the sidebar's open tab; each tab has its own. */
export const switcher = (page: Page) =>
  page.locator("[data-machine-switcher]").filter({ visible: true });
/** A machine in the open menu; "" is the hub. */
export const machineOption = (page: Page, id: string) =>
  page.locator(`[data-machine-option="${id}"]`);
export const unavailable = (page: Page, code: string) =>
  page.locator(`[data-machine-unavailable="${code}"]`);

/** Opens the drawer where the sidebar is one; leaves an open one as it is. */
export async function openSidebar(page: Page): Promise<void> {
  if (!(await isMobileLayout(page))) return;
  const sidebar = page.locator("#sidebar");
  await expect(sidebar).toBeAttached();
  const isOpen = await sidebar.evaluate((el) => el.classList.contains("open"));
  if (!isOpen) await page.locator("#tree-toggle").click();
  await expect.poll(async () => (await sidebar.boundingBox())!.x).toBe(0);
}

export async function openMachineMenu(page: Page): Promise<void> {
  await openSidebar(page);
  await switcher(page).click();
}

export async function switchMachine(page: Page, id: string): Promise<void> {
  await openMachineMenu(page);
  await machineOption(page, id).click();
}

export async function sendMessage(page: Page, text: string): Promise<void> {
  await expect(page.locator("#pi-chat-composer")).toHaveAttribute("data-chat-available", "true");
  await page.locator("#pi-chat-message").fill(text);
  await page.locator("#pi-chat-send").click();
}
