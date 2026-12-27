# Sequence Flow: Context Compaction

Compacting a session's context from the web UI: the **Compact context** button in the context-usage popover, `/compact [instructions]` typed in the composer, and the compactions pi starts by itself. Issue [#41](https://github.com/ygncode/pi-web/issues/41).

## What pi does

Checked against pi 1.11.0 (`dist/modes/rpc/rpc-mode.js`, `dist/core/agent-session.js`) and by running `pi --mode rpc` with a faux provider (`e2e/compaction/run.mjs` repeats that check).

- The RPC command is `{"type":"compact","customInstructions"?}`. Its response arrives only when the compaction is over and carries `summary`, `firstKeptEntryId`, `tokensBefore`, `estimatedTokensAfter`, `usage`, `details`.
- `/compact` sent as a **prompt** is not a command to pi's prompt path. The model receives the text and answers it.
- pi emits `compaction_start {reason}` and `compaction_end {reason, result | aborted | errorMessage}`. `reason` is `manual`, `threshold` or `overflow`.
- A manual compaction on an idle session emits **no `agent_start` and no `agent_settled`**. Worker run state follows those two events, so nothing would ever mark the worker busy, or free again.
- While a manual compaction runs, pi rejects `prompt` (also with `streamingBehavior`): "Cannot submit a prompt while compaction is in progress".
- `compact` during a run first aborts that run. Its queued steers and follow-ups stay behind in pi's queue.
- A second `compact` cancels the first and starts over.
- `abort` cancels a manual compaction since pi 0.85.0. Before that it answers success and the compaction carries on.
- Failures are ordinary error responses, in English only: `Nothing to compact (session too small)`, `Already compacted`, `Compaction cancelled`, or the provider's error.
- Success appends one entry: `{"type":"compaction","id","parentId","timestamp","summary","firstKeptEntryId","tokensBefore","details","usage","fromHook","systemMessage"}`. `estimatedTokensAfter` is **not** in the file.
- Right after a compaction pi itself does not know the context size (`get_session_stats.contextUsage.tokens` is `null`) until the next response reports usage.

## Rules pi-web enforces

| Rule | Why | Where |
|---|---|---|
| One compaction per session at a time | pi would cancel the running one | `workers.Manager.StartCompaction` reserves the session before its worker exists |
| No compaction during a run, or while a terminal pi runs the session | pi would abort the run; a terminal holds its own copy of the tree | `StartCompaction` (`ErrWorkerBusy`), `Server.startCompaction` (`runsOutsidePiWeb`) |
| No prompt reaches pi during a manual compaction | pi rejects it, and a rejected prompt marks the worker broken | `Manager.Send` and `piRPCWorker.Prompt` return `ErrCompacting` before writing; `/api/chat` and the queue drainer park the message in the chat queue |
| `/compact` never reaches the model | pi would treat it as text | `chat.CompactCommand` in `/api/chat` and the queue drainer; `piRPCWorker.Prompt` refuses it as a last line (`ErrCompactAsPrompt`); the composer routes it client-side |
| The session always becomes usable again | "the chat must not hang" | see [Never stuck](#never-stuck) |

## Sequence: the button

```
Browser (tab A)        Server                      workers.Manager            pi worker            Browser (tab B)
   │ POST /api/compact    │                               │                        │                     │
   │─────────────────────▶│ runsOutsidePiWeb? ── 409 external                     │                     │
   │                      │ StartCompaction ─────────────▶│ reserve session        │                     │
   │                      │   running/compacting? ── 409 running | compacting      │                     │
   │◀── 202 compacting ───│ startTask(timeout 10 min)     │                        │                     │
   │                      │   run(ctx) ──────────────────▶│ workerFor (spawn)      │                     │
   │                      │                               │ Compact ──────────────▶│ file changed?       │
   │                      │                               │                        │  switch_session     │
   │                      │◀─ compaction {running} ───────│◀─ CompactionSink ──────│ compact             │
   │◀─ SSE compaction ────│───────────────────────────────────────────────────────────────────────────▶ │
   │ GET /api/worker-status → {state: running, compaction: {state: running, reason: manual}}  (both tabs)│
   │                      │                               │                        │ …summarising…       │
   │ POST /api/chat "hi"  │ compacting → chat queue       │                        │                     │
   │◀─ 202 queued, compacting                             │                        │                     │
   │                      │                               │◀── response (result) ──│ appends compaction  │
   │                      │◀─ outcome {done, tokensBefore, estimatedTokensAfter} ──│  entry              │
   │◀─ SSE compaction, reload ────────────────────────────────────────────────────────────────────────▶ │
   │ GET /api/session?since=… (the entry)   GET /api/worker-status → {state: idle, compaction: {done…}}  │
   │                      │ status running→idle → queue drainer → Send "hi"                               │
```

`POST /api/compact?id=` takes an optional JSON body `{"customInstructions": "…"}`.

| Response | Meaning |
|---|---|
| `202 {"ok":true,"status":"compacting"}` | Accepted. The outcome is reported through `/api/worker-status`. |
| `409 {"error","reason":"running"}` | A response is running. |
| `409 {"error","reason":"compacting"}` | Already compacting. The browser treats this as "joined", not as an error. |
| `409 {"error","reason":"external"}` | A terminal pi is running the session. |
| `409 {"error"}` | Chat is disabled for the session (its working directory is gone). |

## State every tab sees

`/api/worker-status` carries two fields (`workers.Compaction`):

- `compaction`: the compaction in progress, or how the latest one ended. `state` is `running`, `done`, `failed` or `cancelled`. `reason` is pi's. `kind` classifies a failure: `nothing_to_compact`, `already_compacted`, `timed_out`, or `error` with pi's message in `error`.
- `lastCompacted`: the last compaction that **succeeded**, with `tokensBefore`, `estimatedTokensAfter` and `firstKeptEntryId`. A later failed attempt replaces `compaction` but not this.

While a manual compaction runs the session's `state` is `running`. That one fact keeps the rest of pi-web correct without special cases: the reaper leaves the worker alone, the queue drainer waits, the sidebar shows the session running, a terminal pi on the same session holds its input (it also gets `run` events), and the composer queues instead of sending.

The poll is the source of truth. The per-session SSE event `compaction` (payload: the same object) only makes tabs poll at once; SSE drops events for slow clients, and a dropped one costs a poll interval (1.5 s).

Both fields live in memory (the worker, and the manager for outcomes no worker remembers). What only the worker knew (automatic compactions) is gone when it is reaped; the manager's memory of manual ones is gone when pi-web restarts.

### pi's English error text

pi reports compaction failures as prose. `piCompactionFailures` in `internal/rpc/compact.go` is the only place that reads it and maps it to a `kind`. A message it does not know is `kind: "error"` and shown as pi wrote it; that fallback is the default and is what a reworded pi message degrades to (`TestClassifyCompactionFailure`).

## Browser

`CompactionState` (`web/src/components/session/chat/compaction-state.svelte.js`) is fed by every status poll.

| State | Status label | Popover button | Other |
|---|---|---|---|
| Idle | `idle` | **Compact context** | |
| A response is running | `running` | disabled; "Wait for the current response to finish, then compact." | |
| Running in a terminal | `running` | disabled; "This session is running in a terminal…" | |
| Compacting (manual) | `compacting` | **Compacting…**, busy | Stop button reads "Cancel compaction". No working preview: nothing is being written. Enter queues the message. |
| pi compacting by itself, mid-response | `compacting` | disabled, as for any run | An ordinary run otherwise: preview, stop cancels the response, messages steer. |
| Done | `idle` | **Compact context** | Toast "Context compacted: 150.0k → ~32.0k tokens" |
| Failed | `idle` | **Compact context** | Toast "Compaction failed: <pi's message>" |
| Nothing to compact / already compacted / timed out / cancelled | `idle` | **Compact context** | A toast saying so |

An outcome is announced once, in each tab that saw it happen. A tab opened afterwards stays quiet about it. Only an outcome with a newer `finishedAt` than the last one seen counts: once the idle worker is reaped, `compaction` goes back to the last manual outcome, which can be older than an automatic one already announced. Start and outcome also go to a polite live region.

The status class while a manual compaction runs is `running compacting` (`COMPACTING_STATUS_CLASS`): `running` keeps the stop button and queueing, `compacting` tells `LiveReload` not to show the working cat.

A busy period that was only a manual compaction sends no "Response ready" push (`Server.endedCompactionOnly`) and plays no done sound (`pi-worker-done` carries `detail.compactionOnly`).

### The context ring after a compaction

The ring normally shows the last response's measured usage. After a `compaction` entry that number describes a context that no longer exists, so `collectContextUsage` stops at the entry. Then:

1. `lastCompacted` belongs to this entry (same `firstKeptEntryId` and `tokensBefore`): show pi's `estimatedTokensAfter` as `~N%`.
2. Otherwise (worker reaped, pi-web restarted, a compaction made in a terminal): show `?`.
3. The next response brings measured usage and the ring is exact again.

It never shows the pre-compaction number. pi-web does not estimate the size itself: pi's estimate includes the system prompt and tool declarations, which the browser cannot see. Reading the ring from pi (`get_session_stats`) instead of from the entries would remove the `?` case; that is a possible follow-up.

The compaction entry is one appended line, so it arrives through the incremental `?since` update like any other. On a tail-loaded long session it comes as a full entry (outline stubs drop the summary, loaded entries do not).

## Typed `/compact`

`/compact` and `/compact <instructions>` (any whitespace after the command, so instructions may start on the next line). `parseCompactCommand` (`slash-command.js`) and `chat.CompactCommand` (Go) implement the same rule and share a test table.

| Where it is typed | Result |
|---|---|
| Composer, session idle | Compacts. No message, no pending bubble. |
| Composer, response running, Enter | Queued like any draft. The drainer compacts when its turn comes. |
| Composer, response running, Ctrl+Enter | Asked for now, refused with the reason. Never steered in as text. |
| With images or selected text attached | Refused ("/compact cannot carry …"). Selected text is quoted in front of what was typed, so the composed message would no longer be recognised as the command. |
| Queued row, "send now", session idle | Compacts. |
| Queued row, "send now", while a response or a compaction runs | Stays in the queue, with a toast saying why. It compacts when its turn comes. |
| `POST /api/chat`, `POST /api/chat/queue` from a script | Compacts (`202 compacting`), or `409` with a reason. |

The slash palette lists `/compact` under "pi-web", before pi has answered with its own commands.

## Keyboard shortcut

`Ctrl+L` in the composer (`compact-context` in `web/src/shared/keybindings.js`) opens the context popover with the Compact button focused. `Enter` compacts, closes the popover and returns focus to the textarea (holding it does not send the draft; see [chat.md](./chat.md#11-steering-and-queuing)); `Escape` backs out. It does not compact on the key press alone: a compaction costs a model call and cannot be undone, and pi's terminal binds the same keys to the model selector, so a stray press must be harmless.

- The binding is `ctrl`, not `mod`: `⌘L` is the browser's address bar on macOS and is left alone. `Ctrl+L` is the address bar on Windows and Linux; the composer takes it only while the textarea has focus, as it already did when the keys opened the model selector.
- The model selector keeps `Ctrl+I`. Its former `Ctrl+L` alias is gone.
- With no usage recorded yet there is no popover to open; a toast points to `/compact`.
- Touch devices have no shortcut; the button is the way in.

## Cancelling

The stop button calls `POST /api/chat/cancel`, as for a run.

- pi 0.85.0 or newer: `abort` cancels the compaction. Outcome `cancelled`.
- Older pi: `abort` answers success but pi keeps compacting. The worker asks `get_state`, sees `isCompacting`, and the cancel request answers `409 {"compacting": true}`. The browser shows "This pi version cannot cancel a compaction (it needs pi 0.85.0 or newer). It will finish on its own." and keeps showing the compaction. It then ends normally.
- pi does not answer the abort within 5 s: the worker process is stopped and the worker marked broken at once (`stopProcess`). Outcome `cancelled`; the next use starts a fresh worker.
- Stop pressed before `compact` has been sent (the worker is still reloading a session that changed outside pi-web, or restoring its model): the command is never sent. Outcome `cancelled`.
- The worker is still starting (pi has not been asked yet): the reservation is dropped. Outcome `cancelled`.

## Never stuck

| What goes wrong | What happens |
|---|---|
| pi never answers `compact` | After 10 minutes (`defaultCompactTimeout`) the worker sends `abort`. Outcome `failed`, kind `timed_out`. If pi does not confirm, or is still compacting, the process is stopped and the worker is marked broken in the same step. It must not wait for the exit to be noticed: that comes from pi's output pipes closing, which a child process of pi can delay, and until then an `idle`-looking worker would be handed the queued messages and lose them. |
| pi dies mid-compaction | The pending command fails. Outcome `failed` with the process error. The worker is in `error`, so the next use replaces it. |
| The worker cannot start | Outcome `failed` with the reason; the reservation is released. |
| The browser tab closes | Nothing: the compaction is server-owned work (`startTask`), not tied to the request. |
| pi-web shuts down | The task context is cancelled, the compaction is aborted, shutdown does not wait on pi. |
| Two tabs press the button | One `202`, one `409 compacting`. pi is asked once. |
| A message is sent meanwhile | Parked in the chat queue, sent once when the compaction ends. If the drainer had already popped an item when a compaction took the session, the item is put back at its position (`chatqueue.Store.Restore`). |

## Pieces

| Where | What |
|---|---|
| `internal/rpc/compact.go` | `piRPCWorker.Compact`, abort handling, the failure table, `compaction_start`/`compaction_end` tracking |
| `internal/workers/compaction.go`, `manager.go` | `Compaction` type, `StartCompaction` (reservation, single-flight), `lastCompacted` |
| `internal/chat/compact.go` | `CompactCommand` |
| `internal/server/compact.go` | `/api/compact`, `startCompaction`, `compaction` SSE event, compaction-only push suppression |
| `internal/server/chat.go`, `chat_queue_drainer.go` | Queueing behind a compaction, `/compact` routing, restore-on-race, one dispatch at a time |
| `web/src/components/session/chat/compaction-state.svelte.js` | Browser state, outcome messages, announcements |
| `web/src/components/session/chat/ContextUsage.svelte`, `context-popover.js`, `context-usage.js` | The button, the popover's keyboard/ARIA behaviour, the ring |
| `web/src/components/session/chat/slash-command.js`, `chat-submit.js` | Typed `/compact` |

---

**Tests:** `internal/rpc/compact_test.go`, `internal/workers/compaction_test.go`, `internal/server/compact_test.go`, the Vitest files next to the browser modules, and `e2e/tests/compact.spec.ts` (stub pi). `e2e/compaction/run.mjs` runs the same flow against real pi; see [e2e-testing.md](../dev/e2e-testing.md).
