# Sequence Flow: Web to Terminal (live pi-web runs in a terminal pi)

A session can be open in pi-web and in a terminal `pi` at the same time: two processes on one `.jsonl`. This flow covers how the terminal shows pi-web's run live, and how the two avoid branching the session.

Terminal → web already worked before this: pi-web watches the file and the `session-status/` heartbeat (see [live-reload.md](./live-reload.md)). This flow adds web → terminal.

## The constraint

pi (1.11) loads a session file once and then only appends. Each new entry's `parentId` is the leaf it holds in memory. There is no file lock and no "changed on disk" signal. The only way to re-read the file is to replace the session (`switchSession` on the same file, or RPC `switch_session`). That is allowed only from a command handler, and it rebuilds the runtime.

So a process that writes after the other one appended entries parents its entry under its own stale leaf. On the next load, the leaf is the last line, and the other process's exchange "vanishes" onto a side branch. Both directions are affected: pi-web's worker is reused for up to 10 minutes.

## Rule

**One run at a time per session, and never write from a stale tree.** It is advisory: pi has no lock. It is enforced where runs start, in code pi-web owns: the pi-web extension's `input` hook in the terminal, and `/api/chat` plus the queue drainer in pi-web.

| Situation | Result |
|---|---|
| pi-web running, terminal user presses Enter | Refused. The text goes back to the editor with a notice. Nothing is written. |
| Terminal idle, file has entries it doesn't know | The prompt is held, the session is reloaded (`/pi-web-sync`), then the prompt is resent. |
| Terminal running, web user sends text | Queued in pi-web's chat queue (`202 {status:"queued", external:true}`). The composer says it waits for the terminal. Sent once the terminal run ends. |
| Terminal running, web user sends images | Queued with the message, images included (`202 {status:"queued", external:true}`), and sent with it after the terminal run ends. Over the per-session queued-image cap: `413 {external:true}`. |
| pi-web worker idle, file changed since its last run | The worker sends `switch_session` before the prompt. |

## Sequence: a web run, watched from the terminal

```
terminal pi (TUI)                   pi-web server                       pi-web worker
     │ session_start (mode=tui)            │                                    │
     │── GET /api/settings ───────────────▶│  terminal-live:enabled?            │
     │── GET /events?id=<id> (X-Pi-Token) ▶│                                    │
     │                                     │◀── POST /api/chat (browser) ──     │
     │                                     │── prompt ─────────────────────────▶│
     │                                     │   (worker: file changed since last │
     │                                     │    run? switch_session first)      │
     │◀── event: run {state:running} ──────│◀── agent_start ────────────────────│
     │  widget "● pi-web is answering…"    │                                    │
     │◀── event: chat-preview {content} ───│◀── text_delta … ───────────────────│
     │  widget shows the last lines        │                                    │
     │◀── event: run {state:running,tool} ─│◀── tool_execution_start ───────────│
     │◀── event: run {state:idle} ─────────│◀── agent_settled ──────────────────│
     │  clear widget; foreign entry ids?   │                                    │
     │  → sendUserMessage("/pi-web-sync auto", expandPromptTemplates)           │
     │  → command: switchSession(sameFile), restore the editor draft            │
     │  transcript now shows the web turn                                       │
```

## Sequence: a web message during a terminal run

```
terminal pi            session-status/<id>        pi-web server              queue drainer / worker
    │ agent_start ───────▶ running (heartbeat)          │                          │
    │                                                   │◀─ POST /api/chat ─       │
    │                                                   │ runsOutsidePiWeb → queue │
    │                                                   │── 202 queued, external ─▶ browser notice
    │                                                   │── SSE queue ───────────▶ browser queue panel
    │ agent_settled ─────▶ idle                         │                          │
    │                                                   │ status running→idle ────▶│ kick
    │                                                   │                          │ drainSession: not running
    │                                                   │                          │ Send → worker.Prompt:
    │                                                   │                          │   file changed → switch_session
    │                                                   │                          │   prompt (parented after terminal)
```

## Pieces

| Where | What |
|---|---|
| `internal/rpc/run_events.go`, `worker.go` | `RunEvent` sink: `running` on `agent_start`, `running`+`tool` on `tool_execution_start`, `idle` on `agent_settled`. |
| `internal/rpc/file_sync.go` | The worker stores the session file's size+mtime at spawn and at each `agent_settled`. `Prompt` (when not steering) sends `switch_session` first if the file changed. `SetModel` and `SetThinkingLevel` re-store the stamp after their own entry when the file matched before, so a model switch is not mistaken for an outside change: reloading a session that has no messages yet makes pi fall back to the default model. |
| `internal/server/server.go` | `BroadcastRunEvent` → per-session SSE `event: run`. |
| `internal/server/chat.go` | `runsOutsidePiWeb`: the terminal's `session-status` heartbeat says running and no pi-web worker runs the session. `/api/chat` queues the message (and its images) behind such a run. File activity alone (the 800 ms fallback that also lights the running indicator) never counts, because a just-written file has no run that would ever end and release the queue. Cancel's 409 still uses the broader check. |
| `internal/server/watcher.go` (`noteOwnWrite`) | pi-web's own rename, label, and auto-title appends record the file's resulting modtime. The 800 ms "recent activity" fallback ignores a modtime pi-web wrote itself, and its own write before that, which the watcher still has until it sees the new one, so a web message sent right after a rename isn't queued as "running in a terminal". |
| `internal/server/chat_queue_drainer.go` | Skips sessions running outside pi-web. The running→idle status transition kicks it. |
| `.pi/extensions/lib/terminal-live.ts` | SSE parser plus a reconnecting stream, the `LiveRunView` widget, `scanForeignEntries` (file entry ids the in-memory tree lacks), the `decideTerminalInput` guard, and the `TerminalLive` controller. It sits in a subdirectory without `index.ts`, so pi doesn't load it as an extension. |
| `.pi/extensions/lib/kept-session.ts` | Whether a pi goes on with the session [while pi-web is down](../architecture/running-sessions.md#a-pi-in-a-terminal-meanwhile), so that there is nobody to ask. The terminal is then refused as if pi-web ran it. |
| `.pi/extensions/lib/session-status.ts` | `SessionStatusHeartbeat`: the `session-status/<id>` file `runsOutsidePiWeb` reads. Written in every mode but rpc, so a `pi -p` run also counts. |
| `.pi/extensions/pi-web.ts` | Wiring: the heartbeat on `agent_start`/`agent_settled`/`session_shutdown`; `session_start`/`session_shutdown` (TUI only), the `input` hook, `/pi-web-sync`, `--no-pi-web-live`. `/refresh` uses the same unknown-id check. |
| `web/…/chat-submit.js`, `LiveReload.svelte` | On `external:true`, a toast ("Queued: this session is running in a terminal…"), and the pending bubble is dropped (the queue panel shows the item). |

### Details that matter

- **TUI only.** pi-web's own worker loads this extension in `rpc` mode. Guarding or subscribing there would make the worker refuse its own prompts.
- **"Foreign" means an unknown id, not a count.** Unknown ids are entry ids in the file that `ctx.sessionManager.getEntry` doesn't know. The header and id-less lines are ignored. Only complete lines are read, since a writer may be mid-append. A shrunk file is rescanned.
- **Metadata doesn't count.** pi-web's `session_info` (rename and auto-title, which with each-turn titling lands after every terminal turn) and `label` entries are never foreign on their own. Appending under a leaf that predates them loses nothing: they become dead-end siblings, the next load's leaf is still the last line, and pi finds the name and labels by walking every entry. This was checked against pi's `SessionManager`. Syncing for them would rebuild the terminal's runtime after every turn. A message after them still counts.
- **Why a command.** `switchSession` is only on `ExtensionCommandContext`. Event handlers (`input`, SSE callbacks) trigger `/pi-web-sync` through `pi.sendUserMessage(…, {expandPromptTemplates:true})` on a `setTimeout(0)`. pi dispatches that as a command and never writes it to the session as a user message.
- **Resend.** The held prompt (text and images) is resent from `withSession` via `replaced.sendUserMessage`. Its `source` is `extension`, so the guard lets it through.
- **Draft.** `/pi-web-sync` saves `getEditorText()` before the switch and restores it in `withSession` if the editor came back empty.
- **The model after a reload (pi race).** Reloading a session builds a new model runtime. A provider an extension registers as a `Provider` object (claude-code from pi-automation, pi-ai's faux) is only authenticated once an async availability check finishes. pi restores the session's model without waiting for that check. When it loses the race, the session comes up on `unknown` ("Could not restore model …") and the next prompt fails with "No API key found". This was measured at about 1 in 15–30 reloads. Both writers repair it:
  - **Terminal:** the extension remembers the session's last real model across syncs. A sync that carries a held prompt restores it right away: the replacement instance's `session_start` waits for the provider and calls `pi.setModel` (`restoreModelAfterSync`), and the resend waits for that. An automatic sync can't do that, because `setModel` writes a `model_change` and the queue drainer may send the next web message just as a run settles. Writing then would branch the session. Instead `repairModelWhenQuiet` polls and restores the model only when the tree is in sync, neither side is running, and pi-web has been quiet for 2 s. The input guard also restores it before any typed prompt.
  - **pi-web worker:** after any `switch_session`, the next prompt checks `get_state` and, if the model is `unknown`, retries `set_model` for the session's last model until the provider is ready (`restoreModelIfLost`). pi checks a provider only when it loads a session, so a check that failed is not repeated: after 2 s without success the worker loads the session again. After 10 s the prompt is refused with the reason, such as an extension that pi could not load, and the next message starts a new pi.
- **Startup has the same race.** About 1 in 40 plain `pi` startups (no session to resume, no pi-web involved) come up on `unknown` with "No models available". This is pi's, and only `/model` or a restart fixes it. The handoff check restarts pi in that case, before the extension is under test.
- **Never drop the prompt.** If pi still rejects the resend before writing it (no model, no auth), the text goes back into the editor with the reason. `withSession` must never throw: pi treats that as a failed resume and exits the terminal (`process.exit(1)`).
- **No reload loops.** An automatic sync is skipped when the same foreign ids were already synced once for that file. The memo lives on `globalThis` because the extension instance is rebuilt on every switch.
- **Late join and reconnect.** `chat-preview` carries the accumulated text, so joining mid-run shows everything so far. After each (re)connect the controller asks `/api/worker-status` whether pi-web is running, in case it missed `run` events.
- **pi-web down.** The panel stays off and the guard sees "not running". The file watcher still triggers syncs for entries another process wrote.
- **New project directories.** pi creates a new project's session directory and its first file back to back. If the file lands before pi-web's watcher has added the directory, fsnotify reports no Create for it. The file's first change then looks like an initial observation, so there is no reload and no auto-title for that turn. When a new directory is added, any `.jsonl` already in it is treated as just created.
- **Local only.** The base URL comes from pi-web's state file (`detectHostPort`), with `0.0.0.0` mapped to loopback, and the file watch needs the file to be local. For a remote pi-web, the `baseUrl` would come from a configured URL and the foreign-entry check would come from pi-web over HTTP. The controller already takes both as inputs.

## Turning the panel off

- Setting `pi-web:v1:terminal-live:enabled` (default `true`): **Settings → Session Display → Show pi-web runs live in the terminal**, or `pi-web-ctl settings set terminal-live off`. It is read when the terminal starts the session.
- Per process: `pi --no-pi-web-live`, or `PI_WEB_TERMINAL_LIVE=0`.

Turning the panel off does not turn off the write guard or the syncs; those protect the session file either way.

## Known gaps

- A sub-second race remains: a prompt sent on both sides before either side's status is visible. The result is a two-way branch, but nothing is lost (`/tree` reaches both).
- Writes in a stale terminal that don't pass through `input` (`/model`, thinking level, `/name`, labels) can still branch. The automatic sync after a web run keeps that window short.
- The panel shows text and tool names only. Thinking and tool output are not in `chat-preview`.
- Each sync rebuilds the terminal's runtime and re-renders the transcript (`session_shutdown`/`session_start` with reason `resume`, and a "Resumed session" status line).

## Testing

- Go: `internal/rpc/run_events_test.go` (run events, reload before prompt), `internal/server/terminal_handoff_test.go` (`run` SSE, `/api/chat` while a terminal runs, the drainer waiting).
- Extension (vitest): `tests/extensions/terminal-live.test.ts` covers the SSE parser, reconnect, the unknown-id scan, guard decisions, the panel, and the controller guard.
- End to end, by hand (needs `pi` and `tmux`, not in `make check`): `make build && node e2e/terminal-handoff/run.mjs`. It runs the built pi-web on a free port with a temp agent dir, real `pi --mode rpc` workers, and a real interactive `pi` in tmux, with answers from pi-ai's faux provider.
