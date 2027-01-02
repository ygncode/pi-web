# Sequence Flow: Live Reload

pi-web pushes real-time updates to the browser via **Server-Sent Events (SSE)**. This document covers both the file-watching → SSE path and the status-tracking → SSE path.

## Overview

There are three independent live-update mechanisms:

1. **File Change Reload** — when a session JSONL file is modified, the session page fetches the entries appended since its loaded end (`/api/session?since=…&hash=…`, falling back to the full `/api/session`), reconciles canonical entries, and refreshes the visible/browser session title from the returned `name`
2. **Running Status Updates** — when a session starts/stops running, the session sidebar updates its running markers in real-time
3. **Session List Updates** — when a session is created, written, renamed, archived or deleted by anyone, every open tab's session lists change in place

## 1. File Change Reload

### Sequence Diagram

```
┌─────────┐   ┌──────────┐   ┌─────────────┐   ┌────────────┐   ┌─────────┐
│ Editor  │   │  fsnotify │   │  debouncer  │   │   Server   │   │ Browser │
│         │   │  watcher  │   │             │   │            │   │         │
└────┬────┘   └────┬─────┘   └──────┬──────┘   └─────┬──────┘   └────┬────┘
     │             │                │                │               │
     │ saves file  │                │                │               │
     │────────────▶│                │                │               │
     │             │                │                │               │
     │             │ Write event    │                │               │
     │             │────────────────▶                │               │
     │             │                │                │               │
     │             │                │ schedule(path) │               │
     │             │                │─── 50ms timer ─▶                │
     │             │                │                │               │
     │ [more saves]│                │                │               │
     │────────────▶│ Write event    │                │               │
     │             │────────────────▶                │               │
     │             │                │ reset timer    │               │
     │             │                │                │               │
     │             │                │─── timer fires ─▶               │
     │             │                │                │               │
     │             │                │                │ recordModTime │
     │             │                │                │               │
     │             │                │                │─── update fileMod map
     │             │                │                │─── broadcast(sessID, "reload")
     │             │                │                │               │
     │             │                │                │─── recomputeAndBroadcastStatus
     │             │                │                │               │
     │             │                │                │               │
     │             │                │                │   SSE: reload │
     │             │                │                │───────────────▶
     │             │                │                │               │
     │             │                │                │               │─── fetch /api/session?since=<end>&hash=<h>
     │             │                │                │               │    (reset/error → full /api/session)
     │             │                │                │               │─── update document/header title from data.name
     │             │                │                │               │─── append/upsert canonical entries
     │             │                │                │               │
```

### fsnotify Path

At startup, `watchFilesFsnotify()`:

1. Creates an `fsnotify.Watcher`
2. Watches `sessionsDir`
3. Watches each existing project subdir
4. Spawns a goroutine to consume events

On `Create` events:
- If it's a new directory → add to watcher
- If it's a `.jsonl` file → broadcast `new-session` to `__all__`

On `Write` events for `.jsonl` files:
- Schedule debounce (50ms)

### Debouncer

```go
type debouncer struct {
    delay  time.Duration   // 50ms
    timers map[string]*time.Timer
}

func (d *debouncer) schedule(path string) {
    // Reset existing timer or create new one
    // After delay: send path to wakeCh
}
```

The debouncer prevents multiple reloads when editors write files in chunks (e.g., atomic saves).

### Polling Fallback

If `fsnotify` fails to initialize (e.g., on NFS or some container environments), the server falls back to polling:

```go
func (s *Server) watchFilesPolling() {
    ticker := time.NewTicker(1500 * time.Millisecond)
    for range ticker.C {
        s.scanForChanges()
    }
}
```

Polling scans all `.jsonl` files and compares modtimes against `fileMod` map.

Both paths end in `recordModTime(sessID, modtime, size)`, which broadcasts `reload` when the modtime advanced **or** stayed the same while the size changed. Filesystems with coarse timestamps can give two writes the same modtime; if they land in separate debounce windows, a modtime-only check would drop the second reload. The session cache (`Cache.Resolve`) keys parsed sessions on modtime + size for the same reason, so that reload never reads the parse from before the write. A same-size, same-modtime rewrite is still not detected by either (that needs a content hash per stat).

## 2. Running Status Updates

### Sequence Diagram

```
┌─────────────┐   ┌────────────────┐   ┌──────────────┐   ┌─────────┐   ┌─────────┐
│ Terminal pi │   │ session-status │   │ status watcher│   │ Server  │   │ Browser │
│  (writing)  │   │    directory   │   │  (fsnotify)   │   │         │   │ (index) │
└──────┬──────┘   └───────┬────────┘   └───────┬───────┘   └────┬────┘   └────┬────┘
       │                  │                    │                │             │
       │ writes status    │                    │                │             │
       │─────────────────▶│                    │                │             │
       │                  │                    │                │             │
       │                  │ Create/Write/Rename event │                │             │
       │                  │───────────────────▶│                │             │
       │                  │                    │                │             │
       │                  │                    │─── recomputeAndBroadcastStatus
       │                  │                    │                │             │
       │                  │                    │                │ computeRunningStatus
       │                  │                    │                │             │
       │                  │                    │                │─── readSessionStatus
       │                  │                    │                │─── chatSender.Status
       │                  │                    │                │─── hasRecentSessionActivity
       │                  │                    │                │             │
       │                  │                    │                │─── if changed:
       │                  │                    │                │     update lastKnown
       │                  │                    │                │     broadcast to __all__
       │                  │                    │                │             │
       │                  │                    │                │   SSE: status-delta
       │                  │                    │                │─────────────▶
       │                  │                    │                │             │
       │                  │                    │                │             │─── applyDelta()
       │                  │                    │                │             │─── toggle CSS class
       │                  │                    │                │             │
```

### Three Signals for "Running"

`computeRunningStatus(sessionID)` returns true if **any** of these are true:

1. **session-status file** exists and has `state: "running"` and `updatedAt` within 10s TTL. The pi-web extension writes it in terminal pi (any mode but rpc): `running` at `agent_start` with a 3 s heartbeat, `idle` at `agent_settled` (not `agent_end`, which retries, compaction and queued follow-ups can outlive), and deletes it at `session_shutdown`
2. **Chat worker** status is `running` (in-process)
3. **Recent file activity**: JSONL file modtime within 800 ms

### Status Sweeper

A background ticker runs every second:

```go
func (s *Server) runStatusSweeper(stop <-chan struct{}, interval time.Duration) {
    for {
        select {
        case <-ticker:
            s.sweepStatusOnce()  // recompute all known running sessions
        case <-stop:
            return
        }
    }
}
```

A worker's run events recompute the status directly, so the sweeper is not what notices the end of a pi-web run. It catches cases where a signal goes stale (e.g., terminal process crashes without cleaning up its status file).

### SSE Event Types

| Event | Topic | Payload | Trigger |
|-------|-------|---------|---------|
| `reload` | `sessID` | `"reload"` | Session file modified |
| `new-session` | `__all__` | `"new-session"` | New `.jsonl` file created |
| `session-index` | `__all__` | `{"type", "epoch", "seq", …}` | The session list changed, see [below](#3-session-list-updates) |
| `status-snapshot` | `__all__` | `{"running": ["id1", "id2"]}` | Client connects to `/events?id=__all__` |
| `status-delta` | `__all__` | `{"id": "abc", "running": true}` | Running status changes |
| `chat-preview` | `sessID` | `{"content": "...", "done": false}` | Best-effort browser chat preview |
| `compaction` | `sessID` | `{"state": "running"\|"done"\|"failed"\|"cancelled", "reason", "kind", …}` | A compaction started or ended. The page refreshes `/api/worker-status` (the source of truth) and never reloads entries for it; the `compaction` entry arrives through `reload`. See [compaction.md](./compaction.md) |
| `bash` | `sessID` | `[{"command", "state", "output", "startedAt", …}]` | A `!` command started, has new output, or ended. Commands that are not in the session file yet; see [user-commands.md](./user-commands.md) |
| `run` | `sessID` | `{"state": "running"\|"idle", "tool": "bash"}` | pi-web worker run started, moved to a tool, or settled; consumed by a terminal `pi` ([web-to-terminal.md](./web-to-terminal.md)). On a start or end the page also refreshes `/api/worker-status` at once instead of at its next 1.5 s poll; it never triggers a reload or catch-up |

### Browser Handling

**Session layout** (`/events?id=__all__`, `SessionLayout.svelte` via `createStatusEvents`):
```js
// here = machineSessions(machineId), the page's machine
onSnapshot: (snapshot) => here.applySnapshot(snapshot),
onDelta: (delta) => here.applyDelta(delta),
onSessionIndex: (change) => here.index.applyChange(change),
onMessage: (m) => { /* 'new-session' while on "/" (onboarding): open latestSessionUrl() */ }
```

**Session page** (`/events?id=<sessID>`):
```js
es.onmessage = (e) => {
  if (e.data !== 'reload') return
  triggerReload() // serialised: handleSessionReload (live-events.js)
}
es.addEventListener('chat-preview', (e) => renderChatPreview(JSON.parse(e.data)))
```

**Incremental reloads (only what was appended).** pi appends to session files, so a live update normally only needs the entries written since the page last looked. A full `/api/session` of a long session is megabytes (tool-result screenshots): on a real 1,007-line session it was 11.5 MB gzipped per update. `handleSessionReload` therefore asks for the tail first:

- Every `/api/session` reply (and the page-shell bootstrap) carries `hash`, a fingerprint of the file's entries `[0, total)`: a chained FNV-64a over each entry's raw line, computed once per parse (`Session.PrefixHash`, `internal/sessions/session.go`). The model keeps it with `total`.
- When the loaded entries reach the file's end (`from + entries.length === total`) and there is a hash, the reload requests `/api/session?id=…&since=<total>&hash=<hash>` (plus `&outline=1` when the page holds an outline or is still loading it, so stubs for the new entries come along). The server returns `entries[since:]` with the new `total` and `hash` if the file's first `since` entries still fingerprint to `hash`, and `{reset: true}` otherwise.
- The window is validated and appended to the loaded tail by the pure helpers in `web/src/session/live/live-incremental.js` (`liveCursor`, `planIncrementalUpdate`, `mergeIncrementalUpdate`), then reconciled like a full reply. `from` and the outline stay as they were, so a tail-first page stays tail-first; the merged outline and entries equal what a fresh load would return.
- **Falls back to the full fetch** when: the page has no hash (an older server), the loaded range doesn't reach the end, the server resets (file truncated, rewritten in place, replaced, compacted into a new layout, `since` past the end), the reply is non-OK, not JSON, or doesn't line up (`from` ≠ the cursor, `from + entries.length` ≠ `total`, outline stubs missing), the fetch throws, or the loaded end moved while it was in flight (e.g. another reload landed first). The full fetch itself throws on a non-OK reply rather than reconciling an error body into an empty page.
- Upserts (an id written again), duplicate ids, session_info renames and tool results for earlier tool calls arrive as ordinary appended lines; reconcile resolves them as a full load would (last copy wins; tool calls look up their results in `model.entries`).
- The tail is stitched with the outline ahead of it (`stitchOrphanRoots(entries, before)`), so a resumed segment's root that lands right after the loaded window links onto the same entry as in a full load.

Measured on a copy of that 1,007-line session (20 appends, one per update): 11.48 MB → 0.6 KB on the wire per update, 254 ms → 117 ms per fetch (local), and the browser-side parse + reconcile 80 ms → 29 ms.

**Compaction entries.** A compaction appends one `compaction` line, so it reaches the page as an ordinary incremental window, on a tail-loaded long session too (as a full entry, summary included; only outline stubs drop the summary). The context ring stops trusting usage measured before that entry: see [compaction.md](./compaction.md#the-context-ring-after-a-compaction).

**Working preview for runs this page did not start.** `chat-preview` events only exist for runs driven by a pi-web-owned worker, and the optimistic pending preview only exists for a message sent from this tab. A run driven by a terminal `pi` (reported through `session-status/`), or one already in progress when the page loads or reloads, would otherwise show `running` in the composer with no preview. `setupWorkerStatusPolling` (`web/src/components/session/chat/worker-status.js`) dispatches `pi-worker-running` whenever the polled state becomes `running`, including the first poll after load. `LiveReload` answers with `renderWorkingChatState`, which shows the working cat (no pending user message) unless a preview for the current run is already on screen, streaming or finished (the first `running` can arrive after the text is done). A manual compaction makes the session `running` without writing a response, so it gets no working cat: the poll does not dispatch `pi-worker-running` for it, and its `pi-worker-done` carries `detail.compactionOnly` so no "done" sound or notification follows. The detail also names the machine and session, and a page announces only its own. The usual `pi-worker-done` → finish → reload path clears it.

**Settling the preview after a reload.** Once canonical entries land, `clearChatPreview` calls `settleChatPreviewState` (`web/src/session/live/chat-preview.js`). It always drops the optimistic pending user message. While the composer still says `running`, it keeps a preview that is still streaming, and it swaps a finished one (`done`) for the working cat, because a run keeps going after a text block finishes (tool calls, more turns), but only once the reload actually brought a new assistant entry (`assistantLanded`). pi sends `text_end` (the `done` preview) before it writes the message at `message_end`, after the message's tool calls have streamed, so the reload a `done` triggers often finds nothing new; dropping the text then made the answer show, vanish, and show again. Once the run is over, it removes the preview.

**Catch-up when the stream opens.** On connect the server sends only `:ok`; a client gets `reload` events only for writes after it registered. An entry written between the page's last `/api/session` fetch and the stream connecting (first connect after load, the browser's own reconnect after a dropped stream, PWA resume, a network change) would otherwise stay missing until a refresh. So `wireSessionEvents` runs `onOpen` on every EventSource `open`. In `LiveReload` that is `catchUpSessionReload`: it asks `/api/session?id=…&from=<loaded end>&count=0` (no entries, just `total` and `hash`) and runs the serialised reload only when the file has grown past what the page holds, or its fingerprint changed (a file rewritten to the same length), so opening a long session doesn't refetch anything. If the first catch-up after opening the page answers that the session does not exist, it was deleted since this tab last showed it: `SessionPage` drops its cached copy and shows "not found". Reconnects (`online`, `visibilitychange` with a closed source, the backoff timer) just reconnect and rely on that `open` catch-up instead of reloading as well.

**After the page is left.** A reply that arrives once the session page is gone is dropped (`isActive` in `handleSessionReload`), so it cannot change the next page's title or preview.

**Scrolling up ends the following.** `createFollowScrollController` compares scroll positions, so a move that the page makes itself can look like the user. When something at the end goes away, such as the line "Working…", Safari moves the page up a little, and the reply may land before the scroll event does. Changes to the preview that take something away therefore run in `followScroll.withoutOwnMove()`, which takes exactly that move out of the comparison. When the composer shrinks, the scroll event can arrive after the transcript has grown past the old end. The controller recognizes the clamp only if the viewport grew and the position matches where the old transcript would end in that larger viewport. An instant scroll to the end, and a change in `withoutOwnMove()` that leaves the page at its end, record the position and the dimensions immediately and together, because the browser can deliver the scroll event late. Sending a message records them too, because it makes the composer shrink. A move farther up still cancels follow. Keep it that narrow: ignoring scroll events for a time pulls readers back to the end while text streams.

**The button that jumps to the newest message** is put right after `#content`, in the chat's own column, not on `<body>`. So it is centred over the chat with any sidebars, is above the message box and the terminal without knowing their heights, and is covered by whatever covers the chat. `#content` has its own stacking context (`isolation`), which keeps the `z-index` of the button at 1: every menu, panel or picture in or above the column is higher. Nothing that is new has to hide it. It also goes when nothing is left to scroll, which a `ResizeObserver` tells, because no scroll event comes then. Being near the end is not enough there: a chat that is hidden for a moment, or a message box that gets smaller, would pull the reader down with the next message.

**Staying at an older message.** A page follows new messages when it is at the bottom. A link can open an older message, and that may be the last one on the page, so the bottom is not enough to decide. `SessionDataModel.endsAtOlderMessage()` tells whether the chat ends before the newest message of its branch; `createFollowScrollController` then does not follow, also when the link names a target above the newest message. New messages are added below without moving the page. It follows again when the user scrolls down to the newest message, clicks the scroll-to-bottom button or sends a message. Scrolling that the page does itself does not count.

**One reload at a time.** Reload triggers (the SSE `reload` event, a `chat-preview` with `done`, `pi-worker-done`, reconnect/visibility) go through `serializeReloads` (`web/src/session/live/live-events.js`). It runs at most one reload at a time and queues one follow-up for every trigger that lands while that one is in flight. Concurrent fetches can resolve out of order, so an older response could land after a newer one and roll the model back, and the run's last entries would stay hidden until a page refresh. Serialising the fetches means the last response applied was always fetched after the last trigger. It also keeps the incremental cursor simple: each reload starts from the end the previous one left.

The header stats (`<SessionInfoHeader>`) and the steer queue read the model, so they follow every reload, incremental or full; `pi-session-reload` is dispatched after the model has the entries.

## 3. Session List Updates

```
 pi / tmux / other tab      Server                                   Every open tab
        │                     │                                            │
        │ writes .jsonl ─────▶│ noteSessionChanged(id)                     │
        │                     │   50 ms, then at most once per second      │
        │                     │ publishSession(id): re-read the summary,   │
        │                     │   skip if nothing listed has changed       │
        │                     │── session-index {upsert, seq: 8} ─────────▶│ seq 7 → 8: apply in place
        │                     │                                            │
        │                     │            (connection lost, seq → 11)     │
        │                     │◀─────────────────────────────── reconnect ─│
        │                     │── session-index {hello, seq: 11} ─────────▶│ 8 ≠ 11: missed something
        │                     │◀──────────────── GET /api/session-index ───│
        │                     │── snapshot at seq 11 ─────────────────────▶│ replace the list
```

| `type` | Extra fields | Sent when |
|--------|--------------|-----------|
| `hello` | | Client connects, every 25 s, and after a slow client had events dropped |
| `upsert` | `session`, `projectEnabled` | A session was created or its listed fields changed |
| `removed` | `id` | A session was deleted, archived, or turned out to be a hidden btw chat |
| `archive` | | The archive changed |
| `reset` | | Many rows may have changed (whole-project archive, Manage Projects, the btw visibility setting, a moved project folder) |

- **Rate limit.** File activity sends at most one `upsert` per session per second, and less often when the file is slow to read (ten times the read time). The last write is always reported. Rename, auto-title, archive and delete skip the limit.
- **No subscribers, no work.** With no tab connected the file isn't read; only `seq` advances, so the next tab to reconnect knows to reload.
- **Ordering.** The snapshot reads `seq` before the files, so a change during the read is sent again as an event rather than lost. The client holds events that arrive during a load and applies them after it.

Code: `internal/server/session_index.go`, `web/src/index/session-index.svelte.js`.

---

**E2E coverage:** `e2e/tests/session-index.spec.ts` starts, renames and deletes sessions from outside the page, checks the Sessions tab, Projects tab and ⌘K, and checks that a busy session causes no list fetches. `e2e/tests/live-incremental.spec.ts` checks, by recording every `/api/session` request, that live updates on large and small sessions fetch only `?since` windows (never the whole session) and end identical to a fresh load; that a truncated + rewritten file falls back to a full reload and then goes incremental again; renames via `session_info`; the reconnect catch-up; appends during a stub-pi run; and that a finished preview's text never leaves the screen before its entry lands (the stub's `[[textend:held]]` marker sends `text_end`, waits, then writes the message). `e2e/tests/live-reload.spec.ts` appends to a session file on disk and asserts the change surfaces in the browser via SSE. `e2e/tests/live-large-session.spec.ts` covers a session over the large-session threshold: the working cat staying up between the steps of a run (driven by the stub's `[[steps:N:held]]` marker), and a held, older reload response that must not hide entries which arrived after it. `live-reload.spec.ts` appends right after page load, so it also covers the open catch-up (it was flaky, about 3 in 10, before the catch-up existed). See [docs/dev/e2e-testing.md](../dev/e2e-testing.md).
