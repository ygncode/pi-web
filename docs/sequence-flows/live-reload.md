# Sequence Flow: Live Reload

pi-web pushes real-time updates to the browser via **Server-Sent Events (SSE)**. This document covers both the file-watching → SSE path and the status-tracking → SSE path.

## Overview

There are two independent live-update mechanisms:

1. **File Change Reload** — when a session JSONL file is modified, the session page fetches `/api/session`, reconciles canonical entries, and refreshes the visible/browser session title from the returned `name`
2. **Running Status Updates** — when a session starts/stops running, the index page updates card badges in real-time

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
     │             │                │                │               │─── fetch /api/session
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

1. **session-status file** exists and has `state: "running"` and `updatedAt` within 10s TTL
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

This catches cases where a signal goes stale (e.g., terminal process crashes without cleaning up its status file).

### SSE Event Types

| Event | Topic | Payload | Trigger |
|-------|-------|---------|---------|
| `reload` | `sessID` | `"reload"` | Session file modified |
| `new-session` | `__all__` | `"new-session"` | New `.jsonl` file created |
| `status-snapshot` | `__all__` | `{"running": ["id1", "id2"]}` | Client connects to `/events?id=__all__` |
| `status-delta` | `__all__` | `{"id": "abc", "running": true}` | Running status changes |
| `chat-preview` | `sessID` | `{"content": "...", "done": false}` | Best-effort browser chat preview |

### Browser Handling

**Index page** (`/events?id=__all__`):
```js
es.addEventListener('status-snapshot', (e) => this.applySnapshot(e.data))
es.addEventListener('status-delta', (e) => this.applyDelta(e.data))
es.onmessage = (e) => { if (e.data === 'new-session') window.location.reload() }
```

**Session page** (`/events?id=<sessID>`):
```js
es.onmessage = (e) => {
  if (e.data !== 'reload') return
  fetch('/api/session?id=' + encodeURIComponent(sessId))
    .then((r) => r.json())
    .then((data) => {
      if (data.name) updateTitle(data.name)
      // reconcile canonical entries into the model, then settle the preview
      clearChatPreview()
    })
}
es.addEventListener('chat-preview', (e) => renderChatPreview(JSON.parse(e.data)))
```

**Working preview for runs this page did not start.** `chat-preview` events only exist for runs driven by a pi-web-owned worker, and the optimistic pending preview only exists for a message sent from this tab. A run driven by a terminal `pi` (reported through `session-status/`), or one already in progress when the page loads or reloads, would otherwise show `running` in the composer with no preview. `setupWorkerStatusPolling` (`web/src/components/session/chat/worker-status.js`) dispatches `pi-worker-running` whenever the polled state becomes `running`, including the first poll after load. `LiveReload` answers with `renderWorkingChatState`, which shows the working cat (no pending user message) unless a preview for the current run is already on screen. The usual `pi-worker-done` → finish → reload path clears it.

**Settling the preview after a reload.** Once canonical entries land, `clearChatPreview` calls `settleChatPreviewState` (`web/src/session/live/chat-preview.js`). It always drops the optimistic pending user message. While the composer still says `running`, it keeps a preview that is still streaming, and it swaps a finished one (`done`: that text block is now a real entry) for the working cat, because a run keeps going after a text block finishes (tool calls, more turns). Once the run is over, it removes the preview.

**Catch-up when the stream opens.** On connect the server sends only `:ok`; a client gets `reload` events only for writes after it registered. An entry written between the page's last `/api/session` fetch and the stream connecting (first connect after load, the browser's own reconnect after a dropped stream, PWA resume, a network change) would otherwise stay missing until a refresh. So `wireSessionEvents` runs `onOpen` on every EventSource `open`. In `LiveReload` that is `catchUpSessionReload`: it asks `/api/session?id=…&from=<loaded end>&count=0` (no entries, just `total`) and runs the serialised full reload only when the file has grown past what the page holds, so opening a long session doesn't refetch every entry. Reconnects (`online`, `visibilitychange` with a closed source, the backoff timer) just reconnect and rely on that `open` catch-up instead of reloading as well.

**One reload at a time.** Reload triggers (the SSE `reload` event, a `chat-preview` with `done`, `pi-worker-done`, reconnect/visibility) go through `serializeReloads` (`web/src/session/live/live-events.js`). It runs at most one `/api/session` fetch at a time and queues one follow-up for every trigger that lands while that fetch is in flight. Concurrent fetches can resolve out of order. A long session's full reload is several megabytes (tool-result images), so an older response could land after a newer one and roll the model back, and the run's last entries would stay hidden until a page refresh. Serialising the fetches means the last response applied was always fetched after the last trigger.

---

**E2E coverage:** `e2e/tests/live-reload.spec.ts` appends to a session file on disk and asserts the change surfaces in the browser via SSE. `e2e/tests/live-large-session.spec.ts` covers a session over the large-session threshold: the working cat staying up between the steps of a run (driven by the stub's `[[steps:N:MS]]` marker), and a held, older reload response that must not hide entries which arrived after it. `live-reload.spec.ts` appends right after page load, so it also covers the open catch-up (it was flaky, about 3 in 10, before the catch-up existed). See [docs/dev/e2e-testing.md](../dev/e2e-testing.md).
