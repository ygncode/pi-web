// Live view of pi-web runs inside a terminal pi, plus the write discipline that
// keeps two pi processes on one session file from branching it.
//
// pi never re-reads a loaded session file and has no lock, so this module:
//   - streams pi-web's per-session SSE (`run`, `chat-preview`) into a widget,
//   - detects entries another process appended (ids the in-memory tree lacks),
//   - reloads the session (via the /pi-web-sync command) when it is safe, and
//   - refuses or defers a terminal prompt that would write from a stale tree.
// See docs/sequence-flows/web-to-terminal.md.
//
// This file lives in a subdirectory without index.ts, so pi's extension
// discovery does not load it as an extension of its own.
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { truncateToWidth, wrapTextWithAnsi } from "@earendil-works/pi-tui";
import { closeSync, fstatSync, openSync, readSync, watch, type FSWatcher } from "node:fs";
import { basename } from "node:path";

export const SYNC_COMMAND = "pi-web-sync";
export const TERMINAL_LIVE_SETTING = "pi-web:v1:terminal-live:enabled";
const WIDGET_KEY = "pi-web-live";
const STATUS_KEY = "pi-web";
const PANEL_TEXT_LINES = 8;
const FILE_CHANGE_DEBOUNCE_MS = 300;
const REQUEST_TIMEOUT_MS = 1500;
const MODEL_REPAIR_QUIET_MS = 2000;
const MODEL_REPAIR_POLL_MS = 500;

// ── SSE ─────────────────────────────────────────────────────────────

export interface SseMessage {
  event: string;
  data: string;
}

/** Incremental text/event-stream parser: feed it decoded chunks as they arrive. */
export function createSseParser(onMessage: (message: SseMessage) => void): (chunk: string) => void {
  let buffer = "";
  let event = "";
  let data: string[] = [];
  return (chunk) => {
    buffer += chunk;
    for (;;) {
      const lineEnd = buffer.search(/\r\n|\r|\n/);
      if (lineEnd === -1) return;
      // A trailing \r may be the first half of a \r\n split across chunks.
      if (buffer[lineEnd] === "\r" && lineEnd === buffer.length - 1) return;
      const separatorLength = buffer.startsWith("\r\n", lineEnd) ? 2 : 1;
      const line = buffer.slice(0, lineEnd);
      buffer = buffer.slice(lineEnd + separatorLength);
      if (line === "") {
        if (data.length > 0) onMessage({ event: event || "message", data: data.join("\n") });
        event = "";
        data = [];
        continue;
      }
      if (line.startsWith(":")) continue;
      const colon = line.indexOf(":");
      const field = colon === -1 ? line : line.slice(0, colon);
      let value = colon === -1 ? "" : line.slice(colon + 1);
      if (value.startsWith(" ")) value = value.slice(1);
      if (field === "event") event = value;
      else if (field === "data") data.push(value);
    }
  };
}

export function reconnectDelayMs(attempt: number): number {
  return Math.min(10_000, 500 * 2 ** attempt);
}

export interface EventStreamOptions {
  url: string;
  headers?: Record<string, string>;
  fetchImpl?: typeof fetch;
  onMessage: (message: SseMessage) => void;
  /** Called after every successful (re)connect, before any message. */
  onOpen?: () => void;
  sleep?: (ms: number, signal: AbortSignal) => Promise<void>;
}

function abortableSleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    timer.unref?.();
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

/**
 * Keep an SSE subscription open, reconnecting with backoff when it drops.
 * Stops for good on 401/403 (wrong token) or close().
 */
export function openEventStream(options: EventStreamOptions): { close: () => void; done: Promise<void> } {
  const controller = new AbortController();
  const fetchImpl = options.fetchImpl ?? fetch;
  const sleep = options.sleep ?? abortableSleep;
  const done = (async () => {
    let attempt = 0;
    while (!controller.signal.aborted) {
      try {
        const res = await fetchImpl(options.url, {
          headers: { Accept: "text/event-stream", ...options.headers },
          signal: controller.signal,
        });
        if (res.status === 401 || res.status === 403) return;
        if (!res.ok || !res.body) throw new Error(`events: HTTP ${res.status}`);
        attempt = 0;
        options.onOpen?.();
        const parse = createSseParser(options.onMessage);
        const decoder = new TextDecoder();
        const reader = res.body.getReader();
        for (;;) {
          const { value, done: ended } = await reader.read();
          if (ended) break;
          parse(decoder.decode(value, { stream: true }));
        }
      } catch {
        // Dropped or refused; retry below unless closed.
      }
      if (controller.signal.aborted) return;
      await sleep(reconnectDelayMs(attempt), controller.signal);
      attempt += 1;
    }
  })();
  return { close: () => controller.abort(), done };
}

// ── Session file: entries this process does not know ────────────────

// Entries that only annotate the tree (pi-web's renames, auto-titles and
// labels). Appending under a leaf that predates them loses nothing: they
// become dead-end siblings, the next load's leaf is still the last line, and
// pi finds the name and labels by walking every entry. Reloading for them
// alone would rebuild the terminal's runtime after every auto-titled turn.
const METADATA_ENTRY_TYPES = new Set(["session_info", "label"]);

export interface ForeignScan {
  /** Foreign entries that change the conversation; only these need a sync. */
  foreignIds: string[];
  /** Byte offset just past the last complete line read. */
  offset: number;
}

/**
 * Read the session file from `fromOffset` and list entry ids that `isKnown`
 * rejects, i.e. entries another process appended after this one loaded the
 * session. Only complete lines are read (a writer may be mid-append); the
 * header, id-less lines and metadata-only entries are ignored. A file shorter than `fromOffset` was
 * rewritten, so it is rescanned from the start.
 */
export function scanForeignEntries(
  path: string,
  fromOffset: number,
  isKnown: (id: string) => boolean,
): ForeignScan {
  let fd: number;
  try {
    fd = openSync(path, "r");
  } catch {
    return { foreignIds: [], offset: fromOffset };
  }
  try {
    const size = fstatSync(fd).size;
    const start = size < fromOffset ? 0 : fromOffset;
    const length = size - start;
    if (length <= 0) return { foreignIds: [], offset: start };
    const buffer = Buffer.alloc(length);
    readSync(fd, buffer, 0, length, start);
    const lastNewline = buffer.lastIndexOf(0x0a);
    if (lastNewline === -1) return { foreignIds: [], offset: start };
    const foreignIds: string[] = [];
    for (const line of buffer.subarray(0, lastNewline).toString("utf8").split("\n")) {
      if (!line.trim()) continue;
      let entry: { type?: unknown; id?: unknown };
      try {
        entry = JSON.parse(line);
      } catch {
        continue;
      }
      if (entry?.type === "session" || typeof entry?.id !== "string") continue;
      if (METADATA_ENTRY_TYPES.has(entry.type as string)) continue;
      if (!isKnown(entry.id)) foreignIds.push(entry.id);
    }
    return { foreignIds, offset: start + lastNewline + 1 };
  } finally {
    closeSync(fd);
  }
}

// ── Input guard ─────────────────────────────────────────────────────

export type InputDecision = "continue" | "refuse" | "sync-then-send";

/**
 * What to do with a prompt typed in the terminal.
 *  - refuse: pi-web is running this session; two runs would interleave writes.
 *  - sync-then-send: the file has entries this tree lacks; writing now would
 *    branch away from them, so reload first and resend.
 */
export function decideTerminalInput(input: {
  source: string;
  streamingBehavior?: string;
  webRunning: boolean;
  hasForeignEntries: boolean;
}): InputDecision {
  // Extension-sent prompts (including our own resend) and steers into the
  // terminal's own run are not new writes from a stale tree.
  if (input.source !== "interactive" || input.streamingBehavior) return "continue";
  if (input.webRunning) return "refuse";
  if (input.hasForeignEntries) return "sync-then-send";
  return "continue";
}

// ── Live panel ──────────────────────────────────────────────────────

export interface PanelStyle {
  accent: (text: string) => string;
  muted: (text: string) => string;
}

/** What pi-web is doing right now, rebuilt from its SSE events. */
export class LiveRunView {
  running = false;
  tool = "";
  text = "";

  /** Applies one SSE message; returns true when the panel needs a redraw. */
  apply(message: SseMessage): boolean {
    let data: { state?: string; tool?: string; content?: string; done?: boolean };
    try {
      data = JSON.parse(message.data);
    } catch {
      return false;
    }
    if (message.event === "run") {
      this.running = data.state === "running";
      if (!this.running) {
        this.tool = "";
        this.text = "";
      } else if (data.tool) {
        this.tool = data.tool;
      }
      return true;
    }
    if (message.event === "chat-preview" && typeof data.content === "string") {
      // A done preview finishes a text block; it must not revive a settled run.
      if (!data.done) this.running = true;
      if (this.running) this.text = data.content;
      return this.running;
    }
    return false;
  }

  setRunning(running: boolean): void {
    this.running = running;
    if (!running) {
      this.tool = "";
      this.text = "";
    }
  }

  render(width: number, style: PanelStyle): string[] {
    if (!this.running) return [];
    const header =
      style.accent("● pi-web is answering this session") +
      (this.tool ? style.muted(` · ${this.tool}`) : "");
    const textWidth = Math.max(10, width - 2);
    const body = this.text.trim()
      ? wrapTextWithAnsi(this.text.trimEnd(), textWidth).slice(-PANEL_TEXT_LINES)
      : [style.muted("…")];
    return [header, ...body.map((line) => `  ${line}`)].map((line) => truncateToWidth(line, width, "…"));
  }
}

// ── After a sync: model restore and a resend that never drops text ──

export interface ModelRef {
  provider: string;
  id: string;
}

interface RegistryLike {
  find(provider: string, id: string): any;
  hasConfiguredAuth(model: any): boolean;
}

// switchSession builds a new model runtime. A provider an extension registers
// as a Provider object (claude-code, pi-ai's faux) counts as authenticated
// only once an async availability check finishes, and pi restores the
// session's model without waiting for it, so it sometimes falls back to
// "unknown" and the next prompt fails with "No API key". Wait for the
// provider, then put the model the terminal had back.
export async function restoreModelAfterSync(options: {
  wanted: ModelRef;
  current: () => ModelRef | undefined;
  registry: RegistryLike;
  setModel: (model: any) => Promise<boolean>;
  timeoutMs?: number;
  sleep?: (ms: number) => Promise<void>;
}): Promise<boolean> {
  const { wanted, registry } = options;
  const sleep = options.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const deadline = Date.now() + (options.timeoutMs ?? 10_000);
  for (;;) {
    const model = registry.find(wanted.provider, wanted.id);
    if (model && registry.hasConfiguredAuth(model)) {
      const current = options.current();
      if (current?.provider === wanted.provider && current.id === wanted.id) return true;
      return options.setModel(model);
    }
    if (Date.now() >= deadline) return false;
    await sleep(50);
  }
}

interface ResendContext {
  sendUserMessage(content: any): Promise<void>;
  sessionManager: { getBranch(): Array<{ type: string; message?: { role?: string } }> };
  ui: { setEditorText(text: string): void; notify(message: string, level: "info" | "warning" | "error"): void };
}

export function promptContent(prompt: PendingPrompt) {
  if (!prompt.images?.length) return prompt.text;
  return [{ type: "text" as const, text: prompt.text }, ...(prompt.images as any[])];
}

/** Puts a held prompt back in the editor and says why. */
export function restorePrompt(ui: ResendContext["ui"], prompt: PendingPrompt, reason: string): void {
  ui.setEditorText(prompt.text);
  const images = prompt.images?.length ? " Attached images were not kept." : "";
  ui.notify(`${reason} Your message is back in the editor.${images}`, "error");
}

/**
 * Send the prompt held across a sync. If pi rejects it before writing it (no
 * model, no auth, a run already started), put it back in the editor instead
 * of dropping it. Returns whether the prompt was written.
 */
export async function resendHeldPrompt(ctx: ResendContext, prompt: PendingPrompt): Promise<boolean> {
  const before = ctx.sessionManager.getBranch().length;
  try {
    await ctx.sendUserMessage(promptContent(prompt));
    return true;
  } catch (error) {
    const written = ctx.sessionManager
      .getBranch()
      .slice(before)
      .some((entry) => entry.type === "message" && entry.message?.role === "user");
    if (written) return true;
    const message = error instanceof Error ? error.message.split("\n")[0] : String(error);
    restorePrompt(ctx.ui, prompt, `Could not send after syncing with pi-web: ${message}`);
    return false;
  }
}

// Handed from the /pi-web-sync command (old extension instance) to the new
// instance's session_start, which outlives the old one's globals.
const modelToRestore: Map<string, ModelRef> = ((globalThis as any).__piWebModelToRestore ??= new Map());
const modelRestored: Map<string, Promise<boolean>> = ((globalThis as any).__piWebModelRestored ??= new Map());
const modelBeforeSync: Map<string, ModelRef> = ((globalThis as any).__piWebModelBeforeSync ??= new Map());

/** Remembers the last model a session really had; "unknown" never replaces it. */
export function noteSessionModel(sessionFile: string, model: ModelRef | undefined): void {
  if (model && model.provider !== "unknown") modelBeforeSync.set(sessionFile, model);
}

/**
 * @param restoreNow restored right after the switch (a held prompt follows)
 * @param before kept for later in case the switch loses the model
 */
export function rememberModelForSync(
  sessionFile: string,
  restoreNow: ModelRef | undefined,
  before: ModelRef | undefined = restoreNow,
): void {
  modelRestored.delete(sessionFile);
  if (restoreNow && restoreNow.provider !== "unknown") modelToRestore.set(sessionFile, restoreNow);
  else modelToRestore.delete(sessionFile);
  noteSessionModel(sessionFile, before);
}

/** The session's last real model. Kept across syncs until one restores it. */
export function lastSessionModel(sessionFile: string): ModelRef | undefined {
  return modelBeforeSync.get(sessionFile);
}

/** Called from session_start of the replacement instance. */
export function startModelRestore(
  sessionFile: string,
  restore: (wanted: ModelRef) => Promise<boolean>,
): void {
  const wanted = modelToRestore.get(sessionFile) ?? undefined;
  if (!wanted) return;
  modelToRestore.delete(sessionFile);
  modelRestored.set(sessionFile, restore(wanted).catch(() => false));
}

export function modelRestoreDone(sessionFile: string): Promise<boolean> {
  const done = modelRestored.get(sessionFile) ?? Promise.resolve(true);
  modelRestored.delete(sessionFile);
  return done;
}

// ── Controller ──────────────────────────────────────────────────────

export interface PendingPrompt {
  text: string;
  images?: unknown[];
}

interface InputLike {
  text: string;
  images?: unknown[];
  source: string;
  streamingBehavior?: string;
}

export function refuseInput(event: { text: string }, ctx: ExtensionContext): { action: "handled" } {
  ctx.ui.setEditorText(event.text);
  ctx.ui.notify("pi-web is answering this session. Wait for it to finish, then send again.", "warning");
  return { action: "handled" };
}

export interface TerminalLiveOptions {
  pi: ExtensionAPI;
  ctx: ExtensionContext;
  sessionFile: string;
  baseUrl: string;
  token: string | null;
  /** Whether a pi goes on with this session while pi-web is down. */
  isKept?: () => boolean;
  /** False when the user disabled the panel with --no-web-live. */
  panelAllowed: boolean;
  fetchImpl?: typeof fetch;
  /**
   * Puts back the model an earlier sync lost (see restoreModelAfterSync).
   * Resolves false when it cannot.
   */
  ensureModel?: () => Promise<boolean>;
}

// Survives the extension instance being rebuilt by switchSession, so an
// entry pi cannot index never causes an endless reload loop.
const lastAutoSync: Map<string, string> = ((globalThis as any).__piWebLastAutoSync ??= new Map());

export class TerminalLive {
  private readonly view = new LiveRunView();
  private stream?: { close: () => void };
  private watcher?: FSWatcher;
  private fileTimer?: ReturnType<typeof setTimeout>;
  private scannedOffset = 0;
  private pending?: PendingPrompt;
  private closed = false;
  private repairTimer?: ReturnType<typeof setInterval>;
  private repairing = false;
  private lastWebActivity = 0;
  private requestRender?: () => void;
  private readonly fetchImpl: typeof fetch;
  private readonly sessionId: string;

  constructor(private readonly options: TerminalLiveOptions) {
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.sessionId = basename(options.sessionFile);
  }

  start(): void {
    try {
      this.watcher = watch(this.options.sessionFile, () => this.onFileChanged());
      this.watcher.unref?.();
    } catch {
      // No file yet (new session): the SSE idle event and the input guard
      // still catch pi-web writes.
    }
    void this.startPanel();
    this.scheduleSyncCheck();
  }

  close(): void {
    this.closed = true;
    this.stopModelRepair();
    this.stream?.close();
    this.watcher?.close();
    if (this.fileTimer) clearTimeout(this.fileTimer);
    this.setPanel(false);
  }

  /**
   * After an automatic sync lost the model, put it back. setModel appends a
   * model_change, so it is a write like a prompt: only from an in-sync tree,
   * with nobody running, and after pi-web has been quiet for a moment, so it
   * does not race the queue drainer sending the next web message right as a
   * run settles. The input guard restores the model before a typed prompt
   * regardless.
   */
  repairModelWhenQuiet(quietMs = MODEL_REPAIR_QUIET_MS): void {
    if (!this.options.ensureModel || this.repairTimer) return;
    this.repairTimer = setInterval(() => void this.tryModelRepair(quietMs), MODEL_REPAIR_POLL_MS);
    this.repairTimer.unref?.();
  }

  private async tryModelRepair(quietMs: number): Promise<void> {
    if (this.closed || this.repairing) return;
    const { ctx } = this.options;
    if (Date.now() - this.lastWebActivity < quietMs) return;
    if (!ctx.isIdle() || ctx.hasPendingMessages() || this.foreignEntryIds().length > 0) return;
    this.repairing = true;
    try {
      if (await this.webRunning()) {
        this.lastWebActivity = Date.now();
        return;
      }
      if (!this.closed && (await this.options.ensureModel!())) this.stopModelRepair();
    } finally {
      this.repairing = false;
    }
  }

  private stopModelRepair(): void {
    if (this.repairTimer) clearInterval(this.repairTimer);
    this.repairTimer = undefined;
  }

  takePendingPrompt(): PendingPrompt | undefined {
    const pending = this.pending;
    this.pending = undefined;
    return pending;
  }

  foreignEntryIds(): string[] {
    const scan = scanForeignEntries(this.options.sessionFile, this.scannedOffset, (id) =>
      Boolean(this.options.ctx.sessionManager.getEntry(id)),
    );
    // Keep rescanning foreign entries until a reload picks them up.
    if (scan.foreignIds.length === 0) this.scannedOffset = scan.offset;
    return scan.foreignIds;
  }

  /** Whether a pi of pi-web runs this session now, also while pi-web itself is down. */
  async webRunning(): Promise<boolean> {
    if (this.options.isKept?.()) return true;
    const status = await this.getJSON<{ state?: string; external?: boolean }>(
      `/api/worker-status?id=${encodeURIComponent(this.sessionId)}`,
    );
    return status?.state === "running" && !status.external;
  }

  async guardInput(event: InputLike, ctx: ExtensionContext): Promise<{ action: "continue" | "handled" }> {
    if (event.source !== "interactive" || event.streamingBehavior) return { action: "continue" };
    const decision = decideTerminalInput({
      source: event.source,
      streamingBehavior: event.streamingBehavior,
      webRunning: await this.webRunning(),
      hasForeignEntries: this.foreignEntryIds().length > 0,
    });
    if (decision === "refuse") return refuseInput(event, ctx);
    if (decision === "sync-then-send") {
      this.pending = { text: event.text, images: event.images };
      this.triggerSync("resend");
      return { action: "handled" };
    }
    // An automatic sync does not restore the model (that would write while
    // pi-web may be answering), so the session can still be on "unknown".
    // Put it back now, before this prompt is validated.
    if (this.options.ensureModel && !(await this.options.ensureModel())) {
      restorePrompt(ctx.ui, { text: event.text, images: event.images }, "No model is available yet after syncing with pi-web.");
      return { action: "handled" };
    }
    return { action: "continue" };
  }

  private async startPanel(): Promise<void> {
    if (!this.options.panelAllowed) return;
    const settings = await this.getJSON<{ settings?: Record<string, string> }>("/api/settings");
    if (this.closed || settings?.settings?.[TERMINAL_LIVE_SETTING] === "false") return;
    this.stream = openEventStream({
      url: `${this.options.baseUrl}/events?id=${encodeURIComponent(this.sessionId)}`,
      headers: this.authHeaders(),
      fetchImpl: this.fetchImpl,
      // A reconnect may have missed the run's start or end.
      onOpen: () => void this.resyncRunState(),
      onMessage: (message) => this.onMessage(message),
    });
  }

  private async resyncRunState(): Promise<void> {
    const running = await this.webRunning();
    if (this.closed) return;
    this.view.setRunning(running);
    this.setPanel(running);
    if (!running) this.scheduleSyncCheck();
  }

  private onMessage(message: SseMessage): void {
    if (this.closed || !this.view.apply(message)) return;
    this.setPanel(this.view.running);
    this.requestRender?.();
    this.lastWebActivity = Date.now();
    if (message.event === "run" && !this.view.running) this.scheduleSyncCheck();
  }

  private setPanel(visible: boolean): void {
    const { ui } = this.options.ctx;
    if (!visible) {
      if (this.requestRender) ui.setWidget(WIDGET_KEY, undefined);
      this.requestRender = undefined;
      ui.setStatus(STATUS_KEY, undefined);
      return;
    }
    if (this.requestRender) return;
    this.requestRender = () => {};
    ui.setStatus(STATUS_KEY, "pi-web answering…");
    ui.setWidget(
      WIDGET_KEY,
      (tui, theme) => {
        this.requestRender = () => tui.requestRender();
        const style: PanelStyle = {
          accent: (text) => theme.fg("accent", text),
          muted: (text) => theme.fg("muted", text),
        };
        return { render: (width: number) => this.view.render(width, style), invalidate: () => {} };
      },
      { placement: "aboveEditor" },
    );
  }

  private onFileChanged(): void {
    if (this.fileTimer) clearTimeout(this.fileTimer);
    this.fileTimer = setTimeout(() => this.scheduleSyncCheck(), FILE_CHANGE_DEBOUNCE_MS);
    this.fileTimer.unref?.();
  }

  private scheduleSyncCheck(): void {
    void this.syncIfSafe();
  }

  /** Reload when another process appended entries and nobody is running. */
  private async syncIfSafe(): Promise<void> {
    const { ctx } = this.options;
    if (this.closed || !ctx.isIdle() || ctx.hasPendingMessages()) return;
    const foreign = this.foreignEntryIds();
    if (foreign.length === 0) return;
    if (await this.webRunning()) return;
    if (this.closed || !ctx.isIdle()) return;
    const attempt = foreign.join(",");
    if (lastAutoSync.get(this.options.sessionFile) === attempt) return;
    lastAutoSync.set(this.options.sessionFile, attempt);
    this.triggerSync("auto");
  }

  private triggerSync(reason: "auto" | "resend"): void {
    // Session replacement is only allowed from a command handler. Defer so
    // the current prompt/event handler unwinds before the runtime is rebuilt.
    const timer = setTimeout(() => {
      if (this.closed) return;
      this.options.pi.sendUserMessage(`/${SYNC_COMMAND} ${reason}`, { expandPromptTemplates: true });
    }, 0);
    timer.unref?.();
  }

  private authHeaders(): Record<string, string> {
    return this.options.token ? { "X-Pi-Token": this.options.token } : {};
  }

  private async getJSON<T>(path: string): Promise<T | undefined> {
    try {
      const res = await this.fetchImpl(`${this.options.baseUrl}${path}`, {
        headers: { Accept: "application/json", ...this.authHeaders() },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (!res.ok) return undefined;
      return (await res.json()) as T;
    } catch {
      return undefined;
    }
  }
}
