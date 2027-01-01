# Sequence Flow: Chat Message

This flow covers a user typing a message (with optional image attachment) in the session page chat composer and sending it.

## Sequence Diagram

```
┌─────────┐   ┌─────────┐   ┌────────────┐   ┌──────────────┐   ┌─────────────┐   ┌──────────┐
│ Browser │   │  Server │   │  sessions  │   │    chat      │   │   workers   │   │  pi rpc  │
│         │   │         │   │  (resolve) │   │  (request)   │   │  (manager)  │   │ (worker) │
└────┬────┘   └────┬────┘   └─────┬──────┘   └──────┬───────┘   └──────┬──────┘   └────┬─────┘
     │             │              │                  │                  │               │
     │ POST /api/chat?id=abc
     │ (multipart: message + images)
     │────────────▶│              │                  │                  │               │
     │             │              │                  │                  │               │
     │             │─── ResolveByID ────────────────▶│                  │               │
     │             │              │                  │                  │               │
     │             │◀───────────── Session + Path ────│                  │               │
     │             │              │                  │                  │               │
     │             │─── Check ChatAvailable ──────────│                  │               │
     │             │   (return 409 if disabled)       │                  │               │
     │             │              │                  │                  │               │
     │             │─── chat.ParseRequest(r) ────────▶│                  │               │
     │             │              │                  │                  │               │
     │             │              │─── ParseMultipartForm               │               │
     │             │              │─── Extract text + image files       │               │
     │             │              │─── Validate size / mime type        │               │
     │             │              │─── base64 encode images             │               │
     │             │              │                  │                  │               │
     │             │◀───────────── chat.Request ──────│                  │               │
     │             │   {Message, Images}               │                  │               │
     │             │              │                  │                  │               │
     │             │─── chatSender.Send(ctx, id, path, req) ──────────▶│               │
     │             │              │                  │                  │               │
     │             │              │                  │                  ├─── workerFor(id, path)
     │             │              │                  │                  │               │
     │             │              │                  │                  ├─── Get existing?
     │             │              │                  │                  │   ┌─ yes ─┐   │
     │             │              │                  │                  │   ▼       │   │
     │             │              │                  │                  │  use it   │   │
     │             │              │                  │                  │   │       │   │
     │             │              │                  │                  │   └───┬───┘   │
     │             │              │                  │                  │       │       │
     │             │              │                  │                  │   no  │       │
     │             │              │                  │                  │   ▼   │       │
     │             │              │                  │                  │─── factory(id, path)──▶│
     │             │              │                  │                  │       │       │
     │             │              │                  │                  │       │─── exec.Command("pi", "--mode", "rpc")
     │             │              │                  │                  │       │─── Start()
     │             │              │                  │                  │       │─── switch_session RPC
     │             │              │                  │                  │       │─── goroutines: consume stdout, wait
     │             │              │                  │                  │       │
     │             │              │                  │                  │◀────── ChatWorker ─│
     │             │              │                  │                  │               │
     │             │              │                  │                  ├─── worker.Prompt(ctx, chatReq)
     │             │              │                  │                  │               │
     │             │              │                  │                  │               ├─── touch() (update idle tracking)
     │             │              │                  │                  │               │
     │             │              │                  │                  │               ├─── BuildPromptCommand(id, chat, streaming)
     │             │              │                  │                  │               │
     │             │              │                  │                  │               ├─── sendAndAwait(ctx, cmd)
     │             │              │                  │                  │               │
     │             │              │                  │                  │               │─── Write JSONL to stdin
     │             │              │                  │                  │               │
     │             │              │                  │                  │               │─── Block on pending channel
     │             │              │                  │                  │               │
     │             │              │                  │                  │               │◀── consume() goroutine
     │             │              │                  │                  │               │    reads stdout line-by-line
     │             │              │                  │                  │               │    matches response by id
     │             │              │                  │                  │               │
     │             │              │                  │                  │               │─── Response arrives
     │             │              │                  │                  │               │─── prompt accepted
     │             │              │                  │                  │               │
     │             │              │                  │                  │◀────────────── nil
     │             │              │                  │                  │               │
     │             │◀───────────── nil ──────────────│                  │               │
     │             │              │                  │                  │               │
     │◀──────── {ok: true, status: "queued"} ───────│                  │               │
     │             │              │                  │                  │               │
     │             │              │                  │                  │               │
     │             │              │                  │                  │               │
     │ GET /api/worker-status?id=abc
     │────────────▶│              │                  │                  │               │
     │             │─── computeRunningStatus ─────────────────────────▶│               │
     │             │              │                  │                  │               │
     │             │              │                  │                  ├─── Status()
     │             │              │                  │                  │   (may return running)
     │             │              │                  │                  │               │
     │◀──────────── {state: "running", model: "…", thinkingLevel: "…"} ─│                  │               │
     │             │              │                  │                  │               │
     │             │              │                  │                  │               │
     │  [Later]    │              │                  │                  │               │
     │  SSE: session-file reload
     │◀──────────── event: reload ──────────────────────────────────────────────────────│
     │             │              │                  │                  │               │
     │  (browser reconciles from `/api/session`; interim assistant text may have appeared earlier via `chat-preview` SSE)
```

## Step-by-Step

### 1. User Submits Chat

Browser sends a `multipart/form-data` POST:

```
POST /api/chat?id=2026-01-15T10-30-00.000Z_a1b2c3d4.jsonl
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary

------WebKitFormBoundary
Content-Disposition: form-data; name="message"

Hello, can you refactor this function?
------WebKitFormBoundary
Content-Disposition: form-data; name="images"; filename="screenshot.png"
Content-Type: image/png

<binary data>
------WebKitFormBoundary--
```

### 2. Request Parsing

`chat.ParseRequest`:

1. Sets `MaxBytesReader` (32 MB default)
2. Calls `ParseMultipartForm`
3. Extracts `message` text field
4. For each `images` file:
   - Read with `io.LimitReader` (10 MB per image)
   - Validate size
   - Detect MIME type (`http.DetectContentType`)
   - Reject non-image types
   - Base64 encode
5. Validate at least one of message or images is present

### 3. Worker Resolution

After parsing succeeds, the server registers the send as server-owned
background work and immediately returns `202 Accepted` with
`{"ok": true, "status": "queued"}`. The task uses the
server lifecycle context: graceful shutdown cancels an in-flight RPC wait and
waits for the task to exit before closing shared resources.

`workers.Manager.workerFor(sessionID, sessionPath)`:

```
Lock mutex
  Check existing worker for sessionID
    If exists and not error → return it
    If exists and error → close and delete
Unlock mutex

Create new worker: factory(sessionID, sessionPath)
  → rpc.NewPiWorkerWithStream(sessionPath, streamSink)

Lock mutex
  Double-check no race winner created one
  Store new worker
Unlock mutex

Return worker
```

### 4. RPC Prompt Command

`piRPCWorker.Prompt` builds and sends:

```json
{"id":"req-K7Q…-5-copy-12","type":"prompt","message":"Hello, can you refactor this function?","images":[{"type":"image","data":"iVBORw0…","mimeType":"image/png"}],"streamingBehavior":"steer"}
```

If the worker is already in `running` state, `streamingBehavior` is `"steer"` to steer an ongoing stream instead of starting a new turn.

### 5. Response Handling

The `consume()` goroutine reads JSONL lines from `pi`'s stdout:

```
{"type":"response","id":"req-K7Q…-5-copy-12","success":true}
```

It matches by `id` and delivers to the waiting `pending` channel. This acknowledges prompt acceptance; the worker stays `running` until Pi emits `agent_settled`. The exception is `"data":{"disposition":"handled"}` (an extension command consumed the prompt): no run starts, so the worker goes back to `idle` right away unless another run is active.

### 6. Streaming Events

While the AI is generating, `pi` may emit stream events:

```
{"type":"agent_start"}
{"type":"message_update", …}
{"type":"message_end"}
{"type":"turn_end"}
{"type":"agent_end","willRetry":true}
{"type":"auto_retry_start", …}
{"type":"agent_start"}
…
{"type":"agent_end","willRetry":false}
{"type":"agent_settled"}
```

`agent_start` marks the worker `running`; only `agent_settled` marks it `idle`.
`agent_end` finishes a low-level run, but retries, compaction recovery, and queued
continuations can still follow. Stream updates feed the preview without deciding
worker liveness, so backoff and silent tools remain protected from idle reaping.

### 7. Error Handling

| Error | Response |
|-------|----------|
| Empty request | 400 `{"error": "message or image required"}` |
| Image too large | 413 `{"error": "image attachment too large"}` |
| Unsupported image type | 415 `{"error": "only image attachments are supported"}` |
| Session not found | 404 `{"error": "not found"}` |
| Chat disabled | 409 `{"error": "This session can be viewed, but chat is disabled because its working directory no longer exists."}` |
| `/compact` while the session is busy | 409 `{"error": "…", "reason": "running" \| "compacting" \| "external"}` |
| RPC failure | 500 `{"error": "…"}` |

When a send fails and the message did not arrive all the same, the browser puts the
text, images and quotes back in front of anything typed meanwhile. If the user has left the session by then, they wait there
as a draft. Drafts are kept on the device, also while a message is on its way; see
[Drafts](../architecture/frontend.md#drafts).

### 8. Worker Lifecycle

Every two minutes, the reaper closes workers that have been `idle` for more than ten
minutes: since the end of the last response, compaction or shell command, or since the
last action of the user (`touch` in `internal/rpc/worker.go`). It never closes one during
retry, compaction, or silent tool work. Model and abort acknowledgements do not settle a run.

**A background job keeps an idle pi for at most two hours** (`backgroundJobLimit`) when it
is to wake pi at its end. Only the extension that started it knows that, so it names the
process IDs of such jobs, always all of them:
`ctx.ui.setWidget("pi-web:background-jobs", ["12345"])`, without lines for none. `bash_bg`
of pi-automation does so. pi-web counts an ID only while that process runs and is a child
of this pi (`BackgroundJobs` in `internal/rpc/jobs.go`), so a sign that is wrong or was
forgotten holds nothing. At the limit pi is closed all the same, and the session page says
so until the next message, command or compaction (`jobLeft` in `/api/worker-status`, in memory only).

Closing kills only pi. A job is left behind: it cannot wake the session any more, and
usually ends as soon as it prints something, because nobody reads its output.

**A restart of pi-web** leaves a pi with a job alone where [a keeper](../architecture/running-sessions.md)
holds it; the two hours go on counting. **Elsewhere it ends every pi, and nobody is told about its jobs.** The notice is gone
too, because it is only in memory. Under systemd the jobs end with pi-web, also those left
behind before: systemd stops everything that the service started (`KillMode=control-group`).
Started by hand, pi-web ends only the pis, and their jobs are left behind as above.
On macOS this was not tried.

Before an idle prompt, the worker compares the session file's size and mtime with the state it last matched (spawn or `agent_settled`) and sends `switch_session` first when another process appended entries, so the new prompt is parented after them rather than branching. See [web-to-terminal.md](./web-to-terminal.md).

A message that is the `/compact` command is not sent as a prompt: `/api/chat` starts a compaction and answers `202 {"status": "compacting"}`. A message sent while the session compacts is parked in the chat queue (`202 {"status": "queued", "compacting": true}`) and sent when the compaction ends, because pi rejects prompts until then. See [compaction.md](./compaction.md).

A message that starts with `!` is text here. Only the composer turns it into a shell command, which goes to `/api/bash`; see [user-commands.md](./user-commands.md).

#### `/reload`

pi knows `/reload` only in its terminal. As an rpc prompt the text goes to the model, and there is no rpc command for it. So `/api/chat` does not send it (`chat.IsReloadCommand`): `Manager.Reload` replaces the session's idle worker, and the new pi reads its settings, MCP servers, extensions and skills. The answer is `200 {"status": "reloaded"}` once the new worker is up, or `409 {"reason": "running"}` during a run. Messages sent meanwhile wait for the new worker. pi starts a session without messages on the default model, so `Reload` puts the model and thinking level back.

`Enter` during a run queues `/reload` like any draft, and the drainer reloads when its turn comes.

### 9. Cancelling a Chat

`POST /api/chat/cancel?id=<id>` aborts the running worker, removes the terminal's session-status file, broadcasts a `reload` event, and returns `{"ok": true, "status": "cancelled"}`. The same request cancels a manual compaction; on a pi older than 0.85.0, which cannot, it answers `409 {"compacting": true}` and the compaction finishes on its own.

pi keeps messages sent during a run (steers) until the current tool call ends, also
through an abort, and adds them to the next message. With `&takeSteers=1`, as the
browser asks, they are taken from pi first (`clear_queue`, pi 0.84.4 or newer) and
returned as `steers`, images included. pi has forgotten them then, so the server also
puts them into the session's queue, marked `stopped`: these never leave by themselves.
The browser puts them into the box, saves them on the device, and only then deletes them
from the queue. If the answer gets lost, the queue panel shows them with the tag
"Stopped". The btw window has no panel and takes them from the queue into its box.

A page can end between saving the text and deleting the copy. So the draft on the device
also names the copies whose text it holds, saved in the same step (`stopped-copies.js`).
Lists of the queue leave out a named copy and delete it again; its name goes 30 seconds
after the copy is gone, because another tab can still hold an older answer of the server. A copy is not named when the text or one of its images could not be saved:
twice is better than lost. In the btw window a Web Lock lets one tab after the other take
stopped messages.

Send and Stop take turns in one place. For 400 ms after a tap on one of them, a tap on
the other is the second half of a double tap and does nothing (`double-tap.js`). Typing
or a click on something else in the composer ends that, and the keyboard is not held
back.

### 10. Model Switch Side Effect

`handleSetModel` updates the worker model via RPC. On success, the worker automatically refreshes its thinking level (`refreshThinkingLevel`) so the UI stays consistent.

### 11. Steering and Queuing

The composer shows one action button at a time (`ChatToolbar.svelte`): an arrow
that sends, or, while a response is running, a spinning **stop** button. The
composer stays enabled during a run, and typing or attaching something swaps
stop back to the arrow (`ChatToolbarState.hasDraft`), which now queues. `Enter`
does the same as the arrow; `Ctrl+Enter` / `⌘Enter` steers instead
(`submitDraft` in `chat-submit.js`). Touch devices steer by queueing and tapping
the arrow on the queued row. Holding `Enter` acts once: `textarea-controls.js`
and `QueuePanel.svelte` ignore its repeats, also when the key went down in a
popover or menu that then focused the textarea. Only a newline begun in the
textarea (`Shift+Enter`, or `Enter` on touch devices) repeats. A
docked panel (`QueuePanel.svelte`) sits above the composer card showing every
pending message — queued and in-flight steers alike — with keyboard navigation,
pause/resume, and per-row delete / send-now / edit actions.

- **Steer** sends the message immediately through the same `POST /api/chat` path.
  Because the worker is already `running`, `piRPCWorker.Prompt` tags the command
  `streamingBehavior:"steer"` (step 4) so pi folds it into the active turn. The
  message appears as a steer row in the panel until the run completes; the user
  can also dismiss the row early (the message is still with pi). Steers are
  **browser-local** — closing the tab discards any unsent steer chip.
- **Queue** holds the message on the **server** in the `chat_queue_items`
  SQLite table (see `internal/chatqueue`). The autonomous backend drainer
  (`internal/server/chat_queue_drainer.go`) watches every session: whenever a
  worker transitions `running → idle` (known at once from the worker's run
  events), the periodic 5-second tick fires, or a
  queue mutation arrives, the drainer pops the head item and feeds it to
  `chatSender.Send` (a queued `/compact` starts a compaction instead). It
  dispatches one item per session at a time: until a popped item has reached
  the worker, further wake-ups for that session do nothing, so two queued
  messages cannot race each other to the worker. The browser is just a viewer; queues survive refreshes,
  browser closes, and pi-web restarts. Messages and commands reach pi in the
  order they arrived, also while it is still starting: `/api/chat` and `/api/bash`
  take a place in the session's line before they answer (`internal/workers/turn.go`).
  Stop holds back what pi has not been given yet and gives the messages back.
  pi can still be preparing a message (input hooks) when Stop clears its queue, so Stop
  waits up to 1 s for pi's answers and clears again (`internal/rpc/steers.go`); new
  messages wait meanwhile. After that second the message goes to the queue with a warning
  (`HoldUnsure`), and is stopped whenever pi answers.
- **Copy on disk.** Until pi writes a message to the session it exists only in memory, so
  `/api/chat` saves a copy in the queue's tables before it answers (`chat_queue_sent`,
  `internal/chatqueue/sent.go`); without it the message is refused. Copies are not listed
  and never sent. A copy goes when pi has written its message. When pi or pi-web ended
  first, `settleCopies` compares it with the session file: the message shows as stopped,
  with the warning when pi may have used it under another text.
- **Where it came from** is saved with it (`chat_queue_source`), so that `pi-web-ctl theme` changes the pages the user is using, see [How the website looks](../architecture/remote-control.md#how-the-website-looks).
- **Who may settle a copy.** Only the pi-web that sent the message, or another one once that
  pi-web and all its pis have ended (`internal/ownerlock`): each pi-web locks a file in
  `pi-web/owners/`, its pis inherit it, and the system releases it with the last of them.
  A pi in [a keeper](../architecture/running-sessions.md#messages-on-their-way) has a lock of its own.
  Until then another pi-web shows the message with the warning. On Windows pis cannot hold
  the lock, so there the warning stays.
- A page that opens also shows the messages pi holds already (`waiting` in
  `GET /api/chat/queue`). A
  message that pi never got, because it did not start, goes to the queue marked as
  stopped (`holdUnsent`), several of them in the order they were sent. The drainer also waits while the
  session runs outside pi-web (a terminal `pi`), and `/api/chat` itself parks
  the message in this queue in that case (`202 {status:"queued",
  external:true}`), images included. See [web-to-terminal.md](./web-to-terminal.md).
- **Images** ride along with a queued message. When the composer has image
  attachments, Queue posts the same multipart form as `/api/chat` (`message`,
  `images`, plus `displayText`), parsed by `chat.ParseRequest` with the same
  limits (10 MB per image, 32 MB per request, sniffed `image/*` only; the
  message may be empty when images are present). The images are stored base64
  in `chat_queue_images` (one row per image, ordered by `idx`), and the drainer
  sends them as `chat.Request.Images`. Listings only carry `imageCount`, which
  the panel shows as an image icon plus count; image data never rides on GET.
  A session's queued image data is capped at 64 MiB of base64 (~48 MiB raw,
  `chatqueue.DefaultMaxQueuedImageBytes`): a POST past it gets **413** and the
  browser gives the draft and its images back with a toast, in front of anything
  typed meanwhile. Images are deleted
  with their item in every path (drain, take, delete, clear), in the same
  transaction.
- **Send now / Edit** (↩ or the row's arrow / **E** on a queued row) call
  `POST /api/chat/queue/take`, which atomically removes the item and returns it
  *with* its images. Send now re-sends it through `POST /api/chat`; Edit puts
  the whole message, quotes included, in front of what is typed in the textarea and
  the images back as composer attachments. If the user has left the session by
  then, it waits there as a draft.
  Because the images come from the server, both work after a reload, when the
  browser no longer holds the original files. A message that Send now could not send
  goes back to the composer. If the take returns 404 (the
  drainer dispatched the item first), the browser does nothing, so a message
  is never sent twice.
- **Pause / Resume** (header button): pause is per-session state in
  `chat_queue_state.paused`, so it persists across tabs and reloads. The
  drainer skips paused sessions; resuming PATCHes `paused=false` and kicks the
  drainer to pick up the next item if the worker is idle.
- **Keyboard** (document-level, only when textarea is empty, and never when
  the key was pressed on a button, a link or inside a dialog, which keep
  their own Enter and Escape): ↑↓ navigate, ⌫
  delete the focused row, ↩ send the focused queued message now (skip-ahead),
  **E** pop the focused queued message back into the textarea for editing, Esc
  blur the panel.

REST surface (single handler in `internal/server/chat_queue.go`):

- `GET    /api/chat/queue?id=<sessionID>`            → `{items, paused}` (each item has `imageCount`)
- `POST   /api/chat/queue?id=<sessionID>`            JSON `{message, displayText}`, or multipart `message` + `images` + `displayText` → the item (with `imageCount`); 413 past the per-session image cap
- `DELETE /api/chat/queue?id=<sessionID>&position=N`
- `PATCH  /api/chat/queue?id=<sessionID>`            body `{paused}`
- `POST   /api/chat/queue/take?id=<sessionID>&position=N` → the removed item with `images: [{type, data, mimeType}]`; 404 if it is already gone

On every mutation the server broadcasts an SSE `queue` event on the session
topic; `live-events.js` translates it to a `pi-queue-event` window event that
`ChatComposer.svelte` listens for and re-fetches the queue from. That keeps
multi-tab and drainer-driven changes (auto-dequeue, etc.) in sync without
polling. An event that lands during a re-fetch causes one more, since the
running one may have read the queue before that change. It also re-fetches
each time the event stream opens, for changes made while it was not open.

State lives in `web/src/components/session/chat/queue-store.svelte.js` (a
Svelte 5 `$state` class with `items`, `paused`, `focusIndex`). The runtime glue
in `steer-queue.js` calls `queue-api.js` for the queued-side mutations
(`add` with files posts multipart; `take` backs send-now and edit), and
installs `sendNow` / `edit` / `resume` callbacks the panel calls back into. An
`activeRun` flag — driven solely by the `pi-chat-message-sent` (→ true) and
`pi-worker-done` (→ false) events — distinguishes the run-starting message
from later steers, so the first message of a run and auto-dequeued messages
are never mistaken for steers. Runs the page did not start are covered by the
`steer` flag on `pi-chat-message-sent`, set when pi-web's worker is already
running. Dismissed steers are browser-local and gone on
reload; queued rows persist server-side until the drainer dispatches them or
the user removes them.

---

**E2E coverage:** `e2e/tests/chat.spec.ts` drives this flow end-to-end with a stub `pi` worker (`e2e/lib/stub-pi/pi`); `e2e/tests/steer-queue.spec.ts` covers the steer/queue flow; `e2e/tests/queue-images.spec.ts` covers queued image messages across a reload; `e2e/tests/compact.spec.ts` covers compaction, including messages sent during one; `e2e/tests/held-enter.spec.ts` covers holding `Enter`. See [docs/dev/e2e-testing.md](../dev/e2e-testing.md).

### 12. Extension Status Lines

Extensions publish footer lines with `ctx.ui.setStatus(key, text)` (for
example `bash_bg`'s `bg 1 running`). In RPC mode pi sends each one as a
fire-and-forget `extension_ui_request` with `method: "setStatus"`.

- `piRPCWorker.handleRPCLine` keeps the latest line per `statusKey`, with
  terminal escapes (colors, OSC hyperlinks) stripped, plus the time of the
  update. A missing or blank `statusText` removes the key, as in pi's footer.
- `/api/worker-status` returns them as `extensionStatuses`, sorted by key, in
  every state, including while the session runs. The composer's existing
  1.5-second poll (`worker-status.js`) feeds `ExtensionStatusStore`.
- `ExtensionStatusBar.svelte` docks a chip above the composer card
  (`Status · <text>` for one line, `Status · <count>` for several). Clicking it
  opens a popover listing each key, line and age.
- **Clear** / **Clear all** call `POST /api/extension-status/dismiss`
  (`{key}` or `{}`), which removes the line(s) in the worker, so every
  browser on the session agrees. The worker remembers the cleared text per
  key: extensions republish the same line often (`bash_bg` on every tool
  call, timers every few seconds), so a cleared line stays hidden until the
  extension sends different text, or clears the key itself first. Clearing
  only hides the line: whatever the extension tracks keeps running. pi's CLI
  has no clear at all (only the extension removes its line), and pi has no
  generic RPC to ask an extension to stop work.
- Lines live in the worker, so they disappear when the idle worker is reaped
  and come back when the extension republishes them in a new worker.
