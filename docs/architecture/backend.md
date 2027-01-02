# Backend Architecture

## Package Layout

```
pi-web/
├── cmd/pi-web/
│   └── main.go                 # Tiny CLI entry point; passes build version to app.Main
├── cmd/export-web/
│   └── main.go                 # Writes the frontend for the piremotecontrol website
├── web/
│   └── assets_embed.go         # Embeds Vite build output from web/dist
├── internal/
│   ├── agentdir/
│   │   └── agentdir.go         # Resolve ~/.pi/agent dir + the paths pi-web stores under it
│   ├── app/
│   │   ├── app.go              # CLI flags, dependency wiring, HTTP mux setup
│   │   ├── network.go          # Bind host / loopback helpers
│   │   ├── previews.go         # Ports and Tailscale addresses of previews
│   │   ├── tailscale.go        # Tailscale Serve detection/configuration
│   │   ├── tailscale_leftover.go # Start message about addresses that lead to a pi-web without a token
│   │   ├── models_cache.go     # Process-wide coalesced cache for model list
│   │   ├── browser.go          # Open the default browser at startup
│   │   ├── sounds.go           # Seed default notification sounds into the agent dir
│   │   ├── update.go           # runInstall / runRestart for self-update
│   │   ├── service_status.go   # Whether a service would start pi-web again
│   │   └── state_file_*.go     # regular/development state files + flock helpers
│   ├── frontend/
│   │   └── assets.go           # Vite manifest parsing + static asset handlers
│   ├── ui/
│   │   ├── spa_page.go         # Live SPA shell renderer (RenderAppShell)
│   │   ├── app_script.go       # SPA Vite module URL path + script tag
│   │   ├── session_page.go     # Session page data prep (bootstrap base64 + CSS)
│   │   ├── live_page.go        # Shared live document head + theme/font providers
│   │   ├── signin_page.go      # Sign-in page: pi-web's token, and the website's steps
│   │   ├── pwa.go              # PWA routes: manifest, sw.js, icons, css, cat.webm
│   │   └── embedded/     # Embedded HTML/CSS/assets (shells, styles)
│   ├── auth/
│   │   ├── auth.go             # Token-based HTTP middleware
│   │   ├── remote_line.go      # Marks requests from the piremotecontrol website
│   │   ├── own_page.go         # The stricter check for the terminal
│   │   └── session.go          # The browser's session cookie and the key that signs it
│   ├── chat/
│   │   ├── request.go          # Multipart chat request parser (text + images)
│   │   └── compact.go          # CompactCommand: recognises "/compact [instructions]"
│   ├── chatqueue/
│   │   └── chatqueue.go        # SQLite-backed per-session chat queue (items + images + paused state)
│   ├── files/
│   │   └── files.go            # Bounded read-only dir listing for @mention autocomplete
│   ├── machines/               # Other machines this pi-web can use
│   │   ├── machines.go         # Machine type, statuses, error codes, id rules
│   │   ├── registry.go         # machines.json: the list and its tokens (mode 0600)
│   │   ├── url.go              # Accepts only https://*.ts.net (loopback for tests)
│   │   ├── check.go            # Status checks through /api/machine-info
│   │   ├── update.go           # The requests an update sends to a machine
│   │   ├── events.go           # Reads a machine's __all__ events, reconnecting
│   │   └── proxy.go            # Forwards allowed paths to a machine
│   ├── preview/                # Running apps in the browser, each on a port of its own
│   │   ├── manager.go          # Which previews are open; previews.json
│   │   ├── proxy.go            # Passes one app through, without pi-web's credentials
│   │   └── signin.go           # Asks auth.Middleware who may open one
│   ├── telegram/               # The client of Telegram's Bot API, see telegram.md
│   ├── remote/                 # The connection to the piremotecontrol website, see remote-control.md
│   │   ├── client.go           # Connects, retries, disconnects
│   │   ├── command.go          # `pi-web remote …`
│   │   ├── config.go           # remote.json (mode 0600)
│   │   ├── frames.go           # The messages
│   │   ├── stream.go           # Requests and their bodies
│   │   └── topics.go           # Live events
│   ├── render/
│   │   ├── assets.go           # Vite manifest parsing helpers
│   │   └── json.go             # WriteJSON / WriteJSONError helpers
│   ├── git/
│   │   ├── command.go          # The only way pi-web runs git
│   │   └── git.go              # git branch info, rename, PR URL detection
│   ├── terminal/               # Shells for the browser, see terminal.md
│   ├── pikeeper/               # Process that holds the pis while pi-web restarts, see running-sessions.md
│   ├── boottime/               # A clock that nobody can set
│   │   ├── terminal.go         # Manager and Terminal: start, list, end
│   │   ├── viewer.go           # What each open page still has to get
│   │   ├── history.go          # The newest output
│   │   ├── socket.go           # WebSocket
│   │   └── shell_*.go          # Unix pty, Windows ConPTY
│   ├── swarms/
│   │   └── swarms.go           # Which session started which, and how many it may start (SQLite), see swarms.md
│   ├── updater/
│   │   └── updater.go          # Background version checker + changelog fetch
│   ├── rpc/
│   │   ├── client.go           # JSONL RPC command builders
│   │   ├── worker.go           # pi --mode rpc subprocess worker
│   │   ├── bash.go             # Shell commands: output, stop, until pi has saved them
│   │   ├── compact.go          # Compact command, abort during compaction, pi failure text → kind
│   │   ├── stream.go           # SSE chat-preview stream accumulator
│   │   ├── prompt.go           # OneShotPrompt: spawn pi for a single prompt (auto-title, Explain), read the answer until agent_settled
│   │   ├── models_only.ts      # pi extension for OneShotPrompt: the user's extensions may register models, nothing else
│   │   └── oneshot.go          # One-shot RPC for model enumeration
│   ├── server/
│   │   ├── server.go           # Server type, deps, SSE registry, route registration, SQLite open
│   │   ├── handlers.go         # index, session, api/session(s), new, fork/clone, rename, locations, models, custom-themes
│   │   ├── request.go          # Shared JSON body decoding + request-size caps
│   │   ├── chat.go             # Chat, set-model, set-thinking, worker-status, commands handlers
│   │   ├── chat_queue.go       # /api/chat/queue handler (list/add/delete/pause) + /api/chat/queue/take
│   │   ├── chat_queue_drainer.go # Autonomous queue dispatcher (running → idle, 5s tick, mutation kick)
│   │   ├── bash.go             # /api/bash: shell commands typed with "!"
│   │   ├── compact.go          # /api/compact, startCompaction, compaction SSE event
│   │   ├── new_session.go      # New-session creation logic
│   │   ├── swarm.go            # Which session asks for a new one; /api/swarm
│   │   ├── swarm_pause.go      # Pause, Stop all and resume
│   │   ├── swarm_room.go       # Whether this computer has room for one more session of a swarm
│   │   ├── swarm_rules.go      # The rules before the first message in a swarm; /api/swarm-rules
│   │   ├── swarm_reports.go    # The last answer of a run goes to the session that started it
│   │   ├── swarm_news.go       # What the user is told when a run in a swarm ends
│   │   ├── git.go              # /api/git/info, /api/git/rename-branch handlers
│   │   ├── diff.go             # /api/git/diff, /api/diff/reviews handlers
│   │   ├── files.go            # /api/files handler + per-cwd file-walk cache
│   │   ├── project_files.go    # read-only Files listing, changes and preview
│   │   ├── settings.go         # Server-backed user settings (/api/settings) + SPA shell helpers
│   │   ├── machine_proxy.go    # /m/<id>/…: SPA shell for pages, proxy for data
│   │   ├── machine_events.go   # /api/machines/events: every machine's __all__ events in one stream
│   │   ├── machine_update.go   # /api/machines/versions and /update: the update job
│   │   ├── machines_api.go     # /api/machines, /api/machines/test, /api/machine-info
│   │   ├── mcp_servers.go      # /api/mcp-servers: edit pi's user-level <agentDir>/mcp.json (order-preserving, secrets masked)
│   │   ├── btw.go              # btw scratch-chat registry: get/new + legacy migration (SQLite)
│   │   ├── auto_title.go       # Auto-title sessions via OneShotPrompt; guards against clobbering user names and against asking the model twice
│   │   ├── auto_title_heuristic.go # Heuristic fallback title from first user message
│   │   ├── metrics.go          # /metrics + /api/metrics + pprof registration (gopsutil sampler)
│   │   ├── scratchpad.go       # Per-project scratchpad get/save (SQLite)
│   │   ├── annotations.go      # Per-session review annotations: list/create/delete + SSE snapshot (SQLite)
│   │   ├── previews.go         # /api/previews: list, switch, open and close previews of running apps
│   │   ├── preview_frame.go    # /preview-frame: the page that holds the frame with an app
│   │   ├── projects.go         # Project visibility prefs: list/toggle/register + index filtering (SQLite)
│   │   ├── archive.go          # /api/archive: archive/unarchive/delete sessions or whole projects (moves files between sessions/ and archives/)
│   │   ├── sound.go            # /api/sounds + /sounds/ asset serving
│   │   ├── themes.go           # User themes: /api/themes + /themes/<name>.css over <agentDir>/pi-web/themes/; also serves the seasonal built-in themes
│   │   ├── push.go             # PushManager: VAPID, subscribe/unsubscribe, NotifyDone, NotifyScheduleDone, NotifyMachineDone
│   │   ├── run_ends.go         # /api/run-ends: this machine's finished runs, for its hubs
│   │   ├── machine_push.go     # Pushes for runs that finish on the hub's machines
│   │   ├── machine_followers.go # One follower per machine in the hub's list
│   │   ├── scheduler.go        # Cron tick loop + fireSchedule runner (creates a session, sends instructions)
│   │   ├── schedules_api.go    # /api/schedules + /api/schedule(/run|/runs) handlers
│   │   ├── insights.go         # /api/insights
│   │   ├── terminals.go        # /api/terminals and its socket
│   │   ├── update.go           # /api/version, check-update, update, restart handlers
│   │   ├── events.go           # SSE endpoint (/events)
│   │   ├── session_index.go    # /api/session-index snapshot + `session-index` SSE changes
│   │   ├── sse_format.go       # SSE event framing helper
│   │   ├── watcher.go          # fsnotify + polling file watcher
│   │   ├── workspace.go        # /api/workspace: the name of this pi-web's workspace
│   │   ├── status.go           # Running-status computation logic
│   │   ├── status_sweeper.go   # Periodic status revalidation
│   │   └── status_watcher.go   # fsnotify on session-status/ dir
│   ├── sessions/
│   │   ├── session.go          # Session/SessionSummary structs, ParseFile, LoadAll, CreateSessionFile, RenameSession, fork/clone
│   │   ├── title.go            # ReadTitleInputs: extract auto-title source text from a session
│   │   ├── cache.go            # Modtime-aware session cache
│   │   └── lookup.go           # Resolve session by ID
│   ├── insights/               # Adds up the use of pi in the session files, see insights.md
│   ├── schedules/
│   │   └── schedule.go         # Schedule/Run structs, SQLite store, cron next-fire (robfig/cron)
│   └── workers/
│       ├── manager.go          # ChatWorker lifecycle: create, cache, reap
│       ├── bash.go             # BashCommand, StartBash/StopBash
│       └── compaction.go       # Compaction state/outcome type and its errors
```

## Key Types

### `server.Server`

Central state holder. Created once at startup, lives for the process lifetime.

```go
type Server struct {
    agentDir      string          // ~/.pi/agent (respects PI_CODING_AGENT_DIR)
    sessionsDir   string          // ~/.pi/agent/sessions
    clients       []*sseClient    // active SSE connections
    clientsMu     sync.RWMutex
    fileMod       map[string]time.Time  // last seen modtime per session
    fileModMu     sync.RWMutex
    chatSender    ChatSender      // workers.Manager
    cache         *sessions.Cache // modtime-aware parse cache
    auth          *auth.Middleware
    now           func() time.Time
    renderAppShell      func(w io.Writer, bootstrap string) error
    models              func(ctx context.Context) (json.RawMessage, error)
    lastKnown     map[string]struct{} // sessions currently broadcast as running
    lastKnownMu   sync.Mutex
    push          *PushManager    // web-push subscriptions + done notifications
    stopCh        chan struct{}
    stopOnce      sync.Once
    wg            sync.WaitGroup

    taskMu     sync.Mutex      // shuts out new tasks and owns taskCtx
    taskCtx    context.Context // server lifecycle context for background work
    taskCancel context.CancelFunc
    stopping   bool

    db            *sql.DB          // SQLite (~/.pi/agent/pi-web.sqlite)
    schedules     *schedules.Store // cron definitions + run history
    chatQueue     *chatqueue.Store // per-session queue items + paused state
    queueDrainer  *queueDrainer    // autonomous queue dispatcher
    updater       *updater.Checker // optional; nil disables /api/version etc.
    runInstall    func(ctx context.Context) error // optional self-update install
    runRestart    func() error                    // optional self-update restart
    updateMu      sync.Mutex      // serializes install/restart
    disableBackgroundJobs bool    // development server: no scheduler/drainer/auto-title/push

    fileWalk     *fileWalkCache  // bounded dir-listing cache for @mention autocomplete
    fileWalkOnce sync.Once

    // Metrics dashboard (see metrics.go) and auto-title bookkeeping (see
    // auto_title.go), grouped so each subsystem owns its fields + lock.
    metrics   metricsState
    autoTitle autoTitleState
}
```

`Deps` (passed to `New`) supplies everything wired from `internal/app`: the
`RenderAppShell` renderer, `Models`, `Cache`, `Auth`,
`ChatSender`, plus the optional `Updater`, `RunInstall`, and `RunRestart`. When
`Updater` is nil the version/update routes are not registered; when
`RunInstall`/`RunRestart` are nil the corresponding endpoints respond `503`.
`DisableBackgroundJobs` marks the internal development server: it still watches
and serves the shared data, but does not run scheduling, queue draining,
auto-titling, or push-delivery side effects.

On `New`, the server opens (and migrates) a SQLite database at
`~/.pi/agent/pi-web.sqlite` with, among others, these tables (all are in `initDB`): `scratchpads` (per project path),
`scratchpads_replaced` (texts that a save without a version replaced),
`settings` (server-backed user settings key/value), `project_prefs` (which
projects are enabled), `app_settings` (the project-filter master switch, default
off, and whether new projects show while it is on), `btw_sessions` (the btw scratch-chat registry), `annotations` (per-session
review notes keyed by session id; see `annotations.go`), `schedules` +
`schedule_runs` (definitions and firing history; see `internal/schedules`),
`review_comments` (per-session diff review notes; see `diff.go`),
`insights_sessions` (what each session file adds up to; see [insights.md](insights.md)), and
`chat_queue_items` + `chat_queue_images` + `chat_queue_state` (queued
messages, their image attachments, and per-session pause state; see
`internal/chatqueue`). See `projects.go`, `settings.go`, `btw.go`,
`schedules_api.go`, and `chat_queue.go`. The pool is capped to a single
connection (`SetMaxOpenConns(1)`) so concurrent writers queue instead of failing
with "database is locked". A `PushManager` (when configured) persists web-push
subscriptions and VAPID keys under the agent dir.

### `sessions.Session`

The domain model for a session file. The scalar fields live on `SessionSummary`
(reused for the index, where entries aren't parsed); `Session` embeds it and adds
the full header + entries.

```go
type SessionSummary struct {
    ID                 string
    SessionUUID        string
    Filename           string
    Project            string
    LastActivity       string
    Name               string
    MessageCount       int
    TokenTotal         int
    CostTotal          float64
    Model              string  // last-known model from messages or model_change
    ModelProvider      string  // provider for the last-known model
    ChatAvailable      bool
    ChatDisabledReason string
}

type Session struct {
    SessionSummary
    Header  map[string]any   // type=="session" line
    Entries []map[string]any // all JSONL lines
}
```

### `workers.Manager`

Manages `pi --mode rpc` subprocesses per session.

```go
type Manager struct {
    mu           sync.Mutex
    workers      map[string]ChatWorker  // sessionID → worker
    creating     map[string]*createCall // single-flight: coalesce concurrent creates per session
    factory      Factory                // (sessionID, sessionPath) → ChatWorker
    pendingSends map[string]int         // accepted Sends not yet acked; keeps Status from dipping to idle
    compacting   map[string]Compaction  // sessions reserved for a manual compaction (single-flight)
    lastCompacted map[string]Compaction // last successful compaction per session
    idleTTL      time.Duration          // default 10m
    reaperStop   chan struct{}
    reaperDone   chan struct{}
}
```

`Manager.Snapshot()` returns one `WorkerSnapshot` per live worker (session ID,
state, model, plus PID/uptime/idle for workers implementing the optional
`inspector` interface). The metrics dashboard consumes it — see
`docs/dev/metrics-dashboard.md`.

### `rpc.piRPCWorker`

A single `pi --mode rpc` subprocess. Communicates via JSONL on stdin/stdout.

```go
type piRPCWorker struct {
    mu                   sync.Mutex
    writeMu              sync.Mutex
    sessionPath          string
    startedAt            time.Time // process start; feeds metrics uptime
    cmd                  *exec.Cmd
    stdin                io.WriteCloser
    status               workers.WorkerStatus
    runActive            bool // between agent_start and agent_settled
    seq                  atomic.Uint64
    pending              map[string]chan response  // in-flight RPC calls
    currentModel         string
    currentProvider      string
    currentThinkingLevel string
    stderrBuf            *stderrText // pi's error output, complete once exited is closed
    exited               chan struct{}
    commands             []workers.SlashCommand // cached get_commands result
    commandsCached       bool
    lastActive           atomic.Int64 // unix nanos; user-initiated actions
    streamSink           StreamEventSink
    streamPreview        *streamPreviewAccumulator
    extensionStatuses    map[string]workers.ExtensionStatus // ctx.ui.setStatus lines by key
    dismissedStatusText  map[string]string // cleared text by key; hidden until it changes
    compaction           *workers.Compaction // in progress, or how the last one ended
    lastCompacted        *workers.Compaction // last one that succeeded (pi's size estimate)
    manualCompaction     chan struct{}       // non-nil while Compact is in flight
}
```

Worker run state follows Pi's RPC lifecycle (`agent_start` → `running`,
`agent_settled` → `idle`), requiring Pi 0.80.5 or newer. `agent_end` is a
low-level boundary and does not release the worker for idle reaping or queued
chat dispatch. Stream activity controls previews, not run state. Model and
abort acknowledgements do not settle runs; late lifecycle events do not clear
process errors. The one prompt that never settles is an extension command: Pi
acknowledges it with `disposition: "handled"` and starts no run, so `Prompt`
returns the worker to `idle` itself unless a run is already active.

A manual compaction is the other thing that never settles: Pi emits
`compaction_start`/`compaction_end` for it but no `agent_start` or
`agent_settled`. `Compact` therefore reports the worker `running` by itself
for the duration and always gives the state back, whether Pi answers, fails,
never answers or dies. Cancelling a compaction needs Pi 0.85.0 or newer; on an
older Pi the cancel request says so and the compaction finishes on its own.
See [compaction.md](../sequence-flows/compaction.md).

## HTTP Handler Map

| Route | Method | Handler | Description |
|-------|--------|---------|-------------|
| `/` | GET | `handleIndex` | Render the SPA shell with the id of the most recently active session (`newestSessionID`); the browser opens that one or the session last used on the device. Without an id it shows the first-session onboarding |
| `/session` | GET | `handleSession` | Render SPA shell for the session route |
| `/settings` | GET | `handleSettingsPage` | Render SPA shell for the settings route |
| `/api/session` | GET | `handleApiSession` | JSON session data (full, `paginate=1` tail plus `outline` stubs when cut, `outline=later` for the shorter opening reply, or `from`/`count` window; `images=later` leaves out pictures of tool results; see [Large sessions](#large-sessions)). Entries omit `message.diagnostics` and content-block `thinkingSignature`/`textSignature`, which the browser never reads; the cached session and the stored file keep them |
| `/api/session/raw` | GET | `handleApiSessionRaw` | The stored session file byte-for-byte (`application/x-ndjson`, attachment) — the live "Download JSONL" |
| `/api/sessions` | GET | `handleApiSessions` | JSON list of session summaries |
| `/api/session-index` | GET | `handleApiSessionIndex` | Snapshot behind the live session lists: `{epoch, seq, sessions, projects, filterEnabled}` |
| `/api/chat` | POST | `handleChat` | Send chat message (multipart) |
| `/api/chat/cancel` | POST | `handleCancelChat` | Refuse the messages named by `unanswered=<sendId>` if they arrive later (`409 {stopped: true}` from `/api/chat`, see `stopped_sends.go`), and abort the pi-web worker's run or manual compaction, or a shell command when nothing else runs; `409 {external: true}` when the session is running outside pi-web (e.g. a terminal pi), leaving its status file alone; `409 {compacting: true}` when this pi cannot cancel a compaction |
| `/api/compact` | POST | `handleCompact` | Start a manual context compaction (optional `{customInstructions}`): `202` once accepted, `409 {reason: running\|compacting\|external}` when the session is busy. See [compaction.md](../sequence-flows/compaction.md) |
| `/api/bash` | POST | `handleBash` | Run a shell command (`{command, excludeFromContext}`): `202` once accepted, `409 {reason: bash\|compacting\|external}`. See [user-commands.md](../sequence-flows/user-commands.md) |
| `/api/bash/stop` | POST | `handleStopBash` | Stop that command, not the response |
| `/api/chat/queue` | GET/POST/DELETE/PATCH | `handleChatQueue` | Per-session queued messages (JSON or multipart with images) + pause state (SQLite) |
| `/api/chat/queue/take` | POST | `handleChatQueueTake` | Atomically remove one queued item and return it with its images (send now / edit) |
| `/api/set-model` | POST | `handleSetModel` | Change model for session |
| `/api/set-thinking-level` | POST | `handleSetThinkingLevel` | Change thinking level |
| `/api/models` | GET | `handleAvailableModels` | List available AI models |
| `/api/worker-status` | GET | `handleWorkerStatus` | Get worker state for session; `arrived` names those of the messages in `send=<sendId>` that the server has got, for a page whose answer was lost; `external: true` when it is running but not through a pi-web worker; `extensionStatuses` lists the worker's `ctx.ui.setStatus` lines; `compaction` is the compaction in progress or how the last one ended, `lastCompacted` the last successful one; `startError` is why the scheduled run that created the session never started; `sendError` is why pi did not take the last message, until the next one; `bash` lists the shell commands that are not in the session file yet, and `bashOnly` is true when nothing else runs |
| `/api/extension-status/dismiss` | POST | `handleDismissExtensionStatus` | Hide one extension status line (`{key}`) or all of them (`{}`) until its text changes |
| `/api/commands` | GET | `handleCommands` | List slash commands exposed by the session worker |
| `/metrics` | GET | `handleMetricsPage` | Worker metrics dashboard (self-contained HTML) |
| `/api/system-usage` | GET | `handleSystemUsage` | CPU and memory in use on the whole machine, for the bar under the composer, ⌘K and the machine menu; readings are shared between tabs. Also bytes of memory and of the disk that holds the agent folder and sessions (the fuller one if they are on two), for `pi-web-ctl machine usage`. What cannot be read is left out, or null for `cpuPercent` |
| `/api/metrics` | GET | `handleMetrics` | JSON snapshot: process + per-worker CPU/RSS (gopsutil); see `docs/dev/metrics-dashboard.md` |
| `/api/debug/pprof/` | GET | `pprof.Index` (+ cmdline/profile/symbol/trace) | Go runtime profiler, auth-gated (`/api`-stripped before Index) |
| `/events` | GET | `handleEvents` | SSE stream |
| `/api/new-session` | POST | `handleNewSession` | Create new session file |
| `/api/fork-session` | POST | `handleApiForkSession` | Fork a session into a new file |
| `/api/clone-session` | POST | `handleApiCloneSession` | Clone a session into a new file |
| `/api/rename-session` | POST | `handleRenameSession` | Append `session_info` rename metadata |
| `/api/label-session` | POST | `handleLabelSessionEntry` | Append a label to a session entry |
| `/api/recent-locations` | GET | `handleRecentLocations` | List known project paths |
| `/api/files` | GET | `handleApiFiles` | Bounded file listing for @mention autocomplete |
| `/api/project-file-actions` | GET/POST | `handleProjectFileActions` | GET `id` and `path`: type and revision of a manageable session-relative entry. POST `id` with `{action, path, name?, revision?}` to create a new empty file or folder, rename within one folder without replacing anything, or delete a file or empty folder. Rename and delete require the inspected revision, which covers mode, time, size and the identity of the file. Uses the same server-side Files switch. |
| `/api/project-files` | GET/PUT | `handleProjectFiles` | GET: session-cwd directory (`dir`), filename/path search (`q`), Git changes (`changes=1`; each file has `kind`, and `staged` and `unstaged` with what changed there; `editedHere` when a `write` or `edit` call of the session succeeded on it, read from the cached session), or regular file preview (`file`). `ignored=1` includes Git-ignored entries; `.git` and symlinks aren't browsable. Previews return UTF-8 text up to 1 MiB, or just metadata for other files. PUT: replace an editable existing `file` with a `text/plain` body and a quoted `If-Match` revision from the preview. Responses aren't cached. |
| `/api/git/info` | GET | `handleGitInfo` | Branch / dirty / PR-URL info for a project |
| `/api/git/rename-branch` | POST | `handleGitRenameBranch` | Rename the current git branch |
| `/api/git/diff` | GET | `handleGitDiff` | Uncommitted working-tree diff (tracked + untracked) of the whole repository the session cwd is in, with paths from its root: `{isRepo, diff, branch, root, truncated}`. `root` is only there when the cwd is a folder below it; `truncated` is true when the size limit omits untracked files. With `file` (and `previous` for a renamed file) it is only that file's diff, with all unchanged lines, up to 2 MiB. Files that usually hold secrets are refused (404), and a folder gives an empty diff |
| `/api/diff/explain` | POST | `handleDiffExplain` | Explain one bounded visible diff excerpt with the session model or the machine’s Explain model setting; only called by an explicit user action |
| `/api/diff/reviews` | GET/POST/DELETE | `handleReviewComments` | Per-session diff review comments for the diff modal (SQLite) |
| `/api/scratchpad` | GET/POST | `handleGetScratchpad` / `handleSaveScratchpad` | Per-project scratchpad (SQLite). A save with an old `version` is refused with 409, see [data-flow.md](data-flow.md#data-flow-scratchpad-notes) |
| `/api/annotations` | GET/POST/DELETE | `handleAnnotations` | Per-session review annotations; mutations broadcast an `annotations` SSE snapshot (SQLite) |
| `/api/settings` | GET/POST | `handleGetSettings` / `handleSaveSettings` | Server-backed user settings (SQLite) |
| `/api/default-model` | GET/POST | `handleGetDefaultModel` / `handleSaveDefaultModel` | The model and thinking level pi starts new sessions with, in `<agentDir>/settings.json`: `{provider, modelId, thinkingLevel}`, `''` for what is not set. See [Default model](#default-model) |
| `/api/mcp-servers` | GET/POST | `handleGetMcpServers` / `handleUpdateMcpServers` | List and edit the user-level MCP servers in `<agentDir>/mcp.json`, the file pi reads. POST `{action: save\|remove\|set-enabled}`. See [MCP servers](#mcp-servers) |
| `/api/machines` | GET/POST/DELETE | `handleMachines` | List the hub's machines with their status, add or update one, remove one. Tokens are never returned. See [machines.md](machines.md) |
| `/api/previews` | GET/POST | `handleGetPreviews` / `handleUpdatePreviews` | Previews of apps running on this computer: list them, switch the feature, open or close one, close all. Not on a headless pi-web. See [previews.md](../sequence-flows/previews.md) |
| `/preview-frame` | GET | `handlePreviewFrame` | The page that frames an open preview, with a policy of its own. See [previews.md](../sequence-flows/previews.md#beside-the-chat) |
| `/api/machines/test` | POST | `handleTestMachine` | Check a URL and token without saving them |
| `/api/machines/events` | GET | `handleMachineEvents` | SSE stream with the `__all__` events of this pi-web and all its machines; `?page=<id>` names the page's own machine. See [machines.md](machines.md#backend) |
| `/api/machines/versions` | GET/POST | `handleMachineVersions` | The version of this pi-web and every machine, and the sessions a restart would stop; POST looks for a new release first. See [machines.md](machines.md#updates) |
| `/api/machines/update` | GET/POST | `handleMachineUpdate` | The current or last update of machines, or start one (409 while one runs). See [machines.md](machines.md#updates) |
| `/api/machine-info` | GET | `handleMachineInfo` | What a hub needs to know about this pi-web: `{apiVersion, version, hostname, piReady, headless}` |
| `/api/telegram` | GET, POST | `handleTelegram` | The [Telegram bot](telegram.md), only for pi-web's own page |
| `/api/ui/machines` | GET | `handleWebsiteMachines` | The machines of the website account this computer is connected to, for `pi-web-ctl`. Only for requests made on this computer. See [remote-control.md](remote-control.md#what-this-computer-may-ask) |
| `/api/run-ends` | GET | `handleRunEnds` | SSE stream of this machine's finished runs, for a hub. See [Notifications](machines.md#notifications) |
| `/m/<id>/…` | any | `handleMachine` | The SPA shell for pages; `/api/…` and `/events` are proxied to that machine |
| `/api/btw` | GET | `handleGetBtw` | Resolve the btw scratch-chat session for a parent (SQLite) |
| `/api/btw/new` | POST | `handleNewBtw` | Create a new btw scratch-chat session (SQLite) |
| `/api/projects` | GET/POST | `handleApiProjects` / `handleUpdateProject` | List projects + filter state (`limit`/`offset`, optional `current` priority + `sessionLimit` bundled summaries, active session IDs per project, `filtered=1` to apply the enabled-projects allowlist with the current project always kept); enable/disable/register/remove, `hide` (one project goes, the others stay, see [Project Visibility](system-overview.md#project-visibility)), bulk enable-all/disable-all, enable-filter/disable-filter (SQLite) |
| `/api/shown-files`, `/api/shown-file`, `/api/page-file` | GET | `handleShownFileInfo`, `handleShownFile`, `handlePageFile` | Files that a session names, anywhere on the computer. See [chat-files.md](../sequence-flows/chat-files.md#server) |
| `/api/page-preview`, `/page/<key>/…` | POST, GET | `handleOpenPagePreview`, `handlePagePreview` | An HTML file as a page in an origin of its own. `/page/` is without auth: the key is the permission. See [chat-files.md](../sequence-flows/chat-files.md#html-pages) |
| `/api/archive` | GET/POST | `handleApiArchive` / `handleUpdateArchive` | List archived sessions grouped by project; `{action: archive\|unarchive\|delete, id \| project, archived}` moves session files between `<agentDir>/sessions` and `<agentDir>/archives` (same project-dir layout) or deletes them permanently. Running sessions are refused (409); an existing destination is never overwritten. A project action tries every session and answers `{ok, count, failed: [{id, error}]}`; it is an error only when nothing changed. Delete also drops the session's chat queue, annotations, review comments and btw row; archive keeps them |
| `/api/terminals`, `/api/terminals/socket` | GET/POST/DELETE | `handleTerminals`, `handleTerminalSocket` | Shells in the browser; 403 while turned off. See [terminal.md](terminal.md) |
| `/api/sounds` | GET | `handleApiSounds` | List available notification sounds |
| `/sounds/` | GET | `handleSounds` | Serve a sound asset (no auth) |
| `/custom-themes.css` | GET | `handleCustomThemes` | User custom theme CSS |
| `/artifact-preview` | GET | `handleArtifactPreview` | The locked-down frame for HTML and SVG previews, without auth and without content. See [artifacts.md](../sequence-flows/artifacts.md) |
| `/themes/<name>.css` | GET | `handleUserThemeCSS` | One user theme's stylesheet from `<agentDir>/pi-web/themes/`, or a seasonal built-in theme's (`christmas-2026`, `2027-new-year`) from the binary, with an `ETag` (no auth: the login gate links it) |
| `/api/workspace` | GET/POST | `handleGetWorkspace` / `handleSaveWorkspace` | The name of this pi-web's workspace. See [machines.md](machines.md#backend) |
| `/api/themes` | GET/POST | `handleGetThemes` / `handleUpdateThemes` | List user themes (`{themes, builtin, active, dir}`), or one theme's CSS with `?name=`; `{action: save\|remove, name, css, create}` writes or deletes `<name>.css`. Broadcasts a `themes` SSE event; removing the active theme resets `pi-web-theme` to `dark` |
| `/api/this-pi-web` | GET | `handleThisPiWeb` | For Settings → This pi-web: `{name, token, website}`. `token` says whether one is set. `website` is null without a `remote.json`, else its `host` (empty when the key cannot be used) and the commands `status` and `disconnect`. Never the token or the key, and not whether the line is up. Not served headless, to a hub or over the line |
| `/api/push/vapid` | GET | `handleVapid` | VAPID public key (when push enabled) |
| `/api/push/subscribe` | POST | `handleSubscribe` | Register a web-push subscription |
| `/api/push/unsubscribe` | POST | `handleUnsubscribe` | Remove a web-push subscription |
| `/api/insights` | GET | `handleInsights` | Use of pi on this computer: `?days=7\|30\|90\|0&tz=<zone>`, 0 is all time. Not forwarded. See [insights.md](insights.md) |
| `/api/insights/totals` | GET | `handleInsightsTotals` | The same without projects and sessions, for a hub and the website |
| `/api/schedules` | GET/POST | `handleApiSchedules` | List schedules (with `nextRunAt`) / create (SQLite) |
| `/api/schedule` | GET/POST/PUT/DELETE | `handleApiSchedule` | Read/update/delete one schedule (`?id=`) |
| `/api/schedule/run` | POST | `handleApiScheduleRun` | Fire a schedule now (`?id=`); returns created `sessionId`, with `background=1` before pi has started |
| `/api/schedule/runs` | GET | `handleApiScheduleRuns` | Run log for a schedule (`?id=`) |
| `/api/version` | GET | `handleVersion` | Current/latest version (when updater set), and `canRestart`: whether pi-web's service runs this process |
| `/api/check-update` | POST | `handleCheckUpdate` | Force a version check |
| `/api/update` | POST | `handleUpdate` | Install the latest pi-web. 409 while an update of machines runs |
| `/api/restart` | POST | `handleRestart` | Restart the service onto the new binary. Without a service pi-web exits and stays off. 409 while an update of machines runs |

The Files editor switch (`pi-web:v1:files:edit`) applies on the session's machine, defaults on, and is checked before a save. With it off, or from [a website that does not pass on what a save needs](remote-control.md#what-the-website-may-do), a preview has no edit revision, and saves and file actions return 403. Saves never create a missing file or write through a symlink; `.git`, known credential names, non-text files, and files over 1 MiB are not editable. LF and uniform CRLF are supported. The server serializes its own saves, checks the revision against the disk again after staging the replacement, and returns 412 for a changed file. It syncs a temporary sibling and atomically renames it over the original, without truncating the original in place. A save keeps permissions, owner, group and extended attributes, or fails without replacing the file; access lists on macOS are not kept. Files with more than one hard link, or of another owner, remain read-only; on Windows, the replacement must match the original security descriptor. The revision check cannot lock out other processes; one can still race the final check and rename, and a Pi tool that read the old version before a save might later write over the newer version.

File actions in Files check the revision again right before the change, but do not lock other programs out. On Linux and macOS another program can still replace the entry between that check and the rename or delete, and a file written in that instant is then deleted. Deleting is permanent and takes only a file or an empty folder.

PWA / static asset routes (registered outside `Server.Register`):

| Route | Source |
|-------|--------|
| `/manifest.webmanifest`, `/sw.js`, `/icon.svg`, `/icon-maskable.svg`, the PNG icons, `/pi-logo.svg`, `/cat.webm` | `internal/ui/pwa.go` (embedded assets; the manifest has the theme's colors for whoever is signed in) |
| `/static/assets/app-*.js`, `/static/assets/...` | Embedded Vite SPA bundle and chunks (`internal/app/app.go` + `internal/frontend`) |

## Large sessions

Sessions with more than `ui.LargeSessionThreshold` entries (default 200,
`PI_WEB_LARGE_SESSION_THRESHOLD`) load only their last
`ui.LargeSessionTailEntries` entries (default 150,
`PI_WEB_LARGE_SESSION_TAIL_ENTRIES`) in full. This applies to
`/api/session?paginate=1`, through `paginatedEntries` in
`internal/server/handlers.go`.

The page itself opens with less: `paginate=1&outline=later` and the bootstrap embedded
in the `/session` shell (`sessionBootstrap`) are the same reply, `openingResponse`. In
a large session it has the last 40 entries, no outline, and `tailFrom`, where the
tail above begins. The page then asks for the rest of the tail and for
`outline=only`. All of it adds up to the `paginate=1` reply, which stays as it was
for an older pi-web on another machine, `pi-web-ctl` and `message-delivery.js`.

These follow-up requests carry `until=N&hash=H`: the page holds the file up to entry
N, with that fingerprint. The server answers `{"reset": true}` when the file does not
begin like that any more, so parts of two versions never end up in one conversation.

Every reply with entries that begin after the first has `precedingId`: the entry in
front of them, if a conversation began before it. The browser needs it to connect a
resumed conversation (`stitchOrphanRoots`) while it has no outline.

`images=later` replaces the data of pictures in tool results with `omitted: true` and
their `width` and `height`. The browser fetches such an entry again without the
parameter (`from=N&count=1`) when a picture is shown. Pictures in user messages, and
pictures whose size cannot be read, are always sent.

When that cut happens (`from > 0`) the response also carries `outline`: one stub
per entry of the whole session, in file order (`len(outline) == total`), built by
`outlineEntries` in `internal/server/outline.go`. A stub has the full entry's
shape plus `"stub": true`, so the browser's tree, filters, search and stats run
on it unchanged. Messages keep only role, timestamp, model, provider,
stopReason, toolName, toolCallId, isError and usage, plus errorMessage and
command cut to 200 runes. Their content becomes one text block (cut to 200
runes) and, for assistants, the tool calls with string arguments only (cut to
120 runes). toolResult content is empty. `custom_message` content and
`branch_summary` summaries are cut to 200 runes, and `compaction` drops its
summary. Other entry types are copied as-is. Stubs are fresh maps, so the
shared cached session is never mutated.

`from`/`count` windows and the full (no-parameter) mode never include
`outline`.

## Auth Flow

Requests of a connected [website](remote-control.md) reach the handlers inside the process, with a mark in their context, and skip all of this.

```
Request ──▶ auth.Wrap(handler)
                │
                ▼
   without a token: passed on by
   a proxy, or unknown Host? → 403
                │
                ▼
     sent by a page of another
      origin? → 403 (also with
             a token)
                │
                ▼
        token set in env?
                │
        ┌───────┴───────┐
        ▼               ▼
      yes              no
        │               │
        ▼               ▼
   extract token    pass through
   (query → Authorization: Bearer → X-Pi-Token),
   without one: the session cookie
        │
        ▼
   constant-time compare
        │
   ┌────┴────┐
   ▼         ▼
 match    mismatch
   │         │
   ▼         ▼
 handler   401 Unauthorized
```

**Session cookie.** Signing in with `?token=` or the form sets the cookie `pi_token`
for 30 days. Browsers send a cookie to every program on the same hostname, whatever
its port, so it never holds the token. Its value is `<expiry>.<signature>`, an
HMAC-SHA256 of expiry and token with a random key from
`~/.pi/agent/pi-web/session-key` (mode `0600`, created at the first start with a token).

- Nothing is stored per browser, and a restart signs nobody out.
- Another token, or a deleted key file, signs every browser out after a restart. One browser cannot be signed out alone.
- Up to beta.49 the cookie held the token. Such a cookie is still accepted, and replaced by the response to the first request that carries it.
- **A program that receives the cookie can still use it** against pi-web until it expires, with all rights of a signed-in browser. pi can run commands, so those rights include reading the token's file. A proxy to another program must remove the cookie.
- **Such a program can also sign the browser out**, by overwriting or deleting the cookie or with `Clear-Site-Data`. It cannot do so by adding a second `pi_token` with a longer path, because every cookie of that name is checked. That is all a `__Host-` name would prevent too, and it does not work over plain HTTP, so the cookie has one plain name.

**Other websites.** `auth.Wrap` refuses them for every route and method, with and
without a token. It is the only place that decides this, and
`TestEveryRouteRefusesForeignRequests` fails for a new route without it.

- An `Origin` must have the host and port of the request, and must not be `http` when
  the request arrived over HTTPS.
- Without an `Origin`, `Sec-Fetch-Site` must be `same-origin` or `none`. A link on
  another website may open a page, but nothing under `/api/` and not `/events`, also
  below `/m/<id>/`.
- Over plain HTTP, browsers send `Sec-Fetch-Site` only to localhost. Reads that run
  something (`runsSomething`) then need a `Referer` of pi-web's own when a browser
  sends them. Another website can still send other reads there, for example with an
  image, but cannot see the answer. **A new `GET` that starts a process or changes
  something belongs in that list**, or better, becomes a `POST`. A browser with the `Referer` switched off cannot use
  these reads there, also on pi-web's own pages.
- Scripts and other machines send none of these headers and pass.
- What only a page uses can ask for more with `auth.FromOwnPage`, as the
  [terminal](terminal.md#security) does.
- Without `Wrap`: icons, manifest, service worker, `/static/`, `/sounds/`, the themes
  and `/artifact-preview`. They hold nothing private and change nothing. `/page/` is without
  it too, because its pages have no cookie: the key in the address is the permission. Previews of
  apps listen on ports of their own and have their own check (`internal/preview/proxy.go`).

**Names (DNS rebinding).** A website can point its own name at this computer, and then
counts as the same origin. So without a token only known names are accepted:

| | Accepted `Host` |
|---|---|
| No token | localhost, loopback addresses, the configured host |
| No token, `--insecure` | also every IP address, the computer's name, `name.local` and its Tailscale name |
| Token | every name, because a browser has no cookie for the foreign one |

Any other name is refused with a page (plain text for scripts) that says what to do.
The log names each refused name once, up to 20 of them.

Tailscale Serve is only configured when `PI_WEB_TOKEN` is set. Serve proxies the
tailnet to the loopback server, so allowlisting its hostname for tokenless access
would silently widen a loopback-only deployment into unauthenticated tailnet-wide
access to the agent — defeating the same non-loopback token guard enforced at
startup. When no token is set, startup skips Serve and stays loopback-only; the
discovered Tailscale hostname is added to the allowlist only alongside a token.

**The published address outlives pi-web.** Tailscale keeps a Serve rule after a stop,
a crash or a reboot, so a later start without a token still receives what arrives
there. The `Host` check does not stop that: Serve passes on the `Host` the client
sent, which may be `localhost`. So without a token, `Wrap` refuses every request with
`X-Forwarded-For`, `X-Forwarded-Host`, `X-Forwarded-Proto` or `Forwarded`. Serve sets
the first one itself, and a client cannot make it leave that out. This needs no
clean-up and no record of what was published, and also covers rules the user made.
Another proxy in front of a pi-web without a token is refused too.

- `--insecure` turns this off. The names above are still checked.
- A raw TCP forward (`tailscale serve --tcp`) adds no headers and cannot be
  recognized. pi-web never makes one.
- pi-web does not take its address back when it stops. A restart and an update stop
  it with the same signal, and would make the address disappear for a moment.
- pi-web changes no rule without a token, because its own looks the same as one the
  user made. `tailscaleWithoutToken` names what leads here in the log at start, with
  the command that removes it, and warns when it is open (the first two cases).

JSON handlers share `decodeJSONBody`, which caps request bodies at 2 MiB,
rejects multiple JSON values, and rejects an explicit media type other than
`application/json`. An omitted `Content-Type` remains valid for CLI
compatibility. Multipart chat uploads retain their separate 32 MiB total and
10 MiB-per-image limits.

## Response Compression

`internal/app/app.go` wraps the whole mux in `server.CompressResponses`
(`internal/server/compress.go`). It gzips (`gzip.BestSpeed`) responses when
the request's `Accept-Encoding` allows gzip and the type is JSON, HTML, CSS,
plain text, JavaScript, or SVG, setting `Content-Encoding: gzip` and
`Vary: Accept-Encoding` and dropping `Content-Length`. Long session payloads
shrink by about 2.5x (11.7 MB of JSON becomes 4.7 MB).

The decision is made on the first 1 KB of body, or at `WriteHeader` when the
headers already rule compression out. Anything not compressed passes through
unbuffered. Passed through untouched: `HEAD` and `Range` requests, 204/206/304
responses, bodies under 1 KB, other types (`text/event-stream`, images, audio),
and responses that already set `Content-Encoding`, such as the already gzipped
`/static/assets/` files. The wrapper implements `http.Flusher`. Flushing
before the decision commits the response uncompressed, so SSE streams and
`/api/restart` reach the client immediately.

## Background Work and Shutdown

Side-effecting asynchronous work started by the server—chat dispatch, worker
prewarming, scheduled runs, queue dispatch, auto-titling, and push
notifications—is registered through `startTask`. Every task receives the
server-owned context. Shutdown prevents new tasks, cancels that context, stops
the long-running watchers/drainers, waits for all accepted work, and only then
closes SQLite. The service restart trigger is intentionally detached because
it must outlive the response that initiates shutdown.

Handlers of event streams are wrapped in `endingStream`, so `EndStreams` can end
them when the HTTP server shuts down. Wrap a new stream too, or every stop waits
for its 5 s deadline.

## SSE Broadcasting

The server maintains a slice of `sseClient` structs. Each client subscribes to a `sessID`:

- `__all__` — the session layout subscribes here (running sidebar markers; `new-session` ends first-session onboarding); receives `new-session`, `status-snapshot`, `status-delta`
- Specific session ID — session page subscribes here; receives `reload` when the file changes, `chat-preview` during streaming, `run` when a pi-web worker run starts/changes tool/settles (used by a terminal `pi`, see [web-to-terminal.md](../sequence-flows/web-to-terminal.md)), `compaction` when a compaction starts or ends (the page then refreshes `/api/worker-status`), `bash` while a `!` command runs, and `annotations` (a full annotation snapshot) whenever a note is created/deleted for that session

While the "All machines" view is on, a page uses `/api/machines/events` in place of `/events?id=__all__`; the hub's own part of it is an ordinary `__all__` client.

Broadcasting is fire-and-forget with a buffered channel (16). If the client is slow, keyless events are dropped rather than blocking. Duplicate `reload` and `new-session` events are coalesced per-client while pending.

## Running-Status Computation

Three signals are OR'd together to determine if a session is "running":

1. **session-status file** (`~/.pi/agent/session-status/<id>`): written by the pi-web extension (`.pi/extensions/lib/session-status.ts`) in every pi that is not a pi-web rpc worker. `running` at `agent_start`, refreshed every 3 s, `idle` at `agent_settled`, removed at `session_shutdown`; files untouched for an hour are pruned at `session_start`. A `running` older than the 10 s TTL counts as idle, so a crashed terminal expires on its own
2. **In-process chat worker**: `chatSender.Status(id).State == running` (a manual compaction or shell command counts, from the moment it is accepted)
3. **Recent file activity**: JSONL file modtime within 800 ms

Status changes are broadcast as SSE `status-delta` events to `__all__` subscribers. A 1-second sweeper periodically revalidates all known running sessions to clean up stale states.

## Sign-in data of pi and pi-web

Files and Diff do not show the content of the files in which pi and pi-web keep sign-in data. Files still lists their names, Diff shows a line in place of the content. `internal/ownfiles` has the one rule:

| Folder | Private |
|---|---|
| `~/.config/pi-web` | Everything |
| `pi-web/` in the agent folder | Everything but `assets/`, `themes/` and `custom-themes.css` |
| The agent folder | Files directly in it, but not `settings.json`, `keybindings.json`, `trust.json`, `.gitignore` and `*.md` |

- **A new file there is private without being added anywhere.** If users should see it, add it to `shownInAgentDir` or `shownInWebDir`.
- It covers the agent folder in use (`PI_CODING_AGENT_DIR`) and the usual one in the home folder.
- Folders and files are compared by identity, so links and other spellings of a path lead to the same answer.
- **Names count too, also of folders that are gone.** git still has the old content of files in a folder that was deleted, or put aside under a name such as `pi-web-old` in the agent folder.
- Diff checks the names in the patch it sends (`withoutPrivate`), not an earlier list. Any other patch of `git.Command` that reaches the page has to go through it too.
- `ownfiles.Private` is for showing and writing, also of a name that does not exist yet. `ownfiles.ContainsPrivate` is for renaming and deleting.
- **It does not lock anyone out.** A signed-in user can read these files through pi, a command or the terminal, and copies elsewhere are ordinary files. `files.SensitivePath` still covers usual names of secret files in projects, in Files and Explain.

## Running git

`git.Command` (`internal/git/command.go`) is the only way pi-web runs git, and `TestOnlyCommandRunsGit` fails for another one. A repository's own settings can name programs for git to start, and looking at a project must not start them.

- **Always off:** the file system monitor, hooks, external diff programs, and fetching what a partial clone lacks. Submodules show as a changed commit, not as a diff of their own.
- **Filters and `textconv`** decide what a diff shows, so the user's own (global and system settings) stay in force. Those of the repository, its worktree and its submodules are replaced by the user's filter of the same name, or by none.
- **Settings are read in the folder where git then runs**, not in the top folder of its files: `core.worktree` can put those into another repository.
- **Git LFS** works when it is installed for the user or for the repository with its usual commands. LFS extensions that a repository names turn LFS off for it.
- A file under a repository's own filter is compared unfiltered, so it can show as changed when it is not.
- Renaming a branch runs no hooks either.
- At a time limit git ends with everything it started: it runs itself again for each submodule, and one can lead back to its project.
- `gh pr view` runs git itself, but only to read settings and remotes.
- **It needs git 2.26** (2020) for Diff and the list of changes: an older git cannot say which settings are the repository's own. These then fail instead of running something. The branch name still works.

## Default model

`/api/default-model` reads and writes three keys of pi's own `<agentDir>/settings.json`: `defaultProvider`, `defaultModel` and `defaultThinkingLevel`. Everything else in the file is left as it is.

- `POST` takes the same shape as `GET` and answers with the saved values. An omitted field is unchanged and `''` removes the value.
- `provider` and `modelId` must be sent together, because one without the other names no model.
- Reading and writing take pi's own lock (`settings.json.lock`), because pi rewrites the file in place. A lock held for more than 2 seconds answers `503`.
- A file that is not valid JSON is never rewritten: `409`. All errors are `{error}`.
- The hub forwards it, so Settings can change it on every machine.

## Errors of pi

What pi says about a failure, on stderr or in a refused command, can be the words of one of the user's extensions and hold a key.

- **`workers.PiError` keeps the two apart.** `Error()` names the problem in pi-web's words and where to look, and is safe to log. `workers.ForBrowser(err)` has pi's own words.
- **pi-web's log never gets pi's words**, because people post logs. An `Error` field of `WorkerStatus`, `Compaction` or `BashCommand` is text for the browser: do not log it.
- **API responses have them**, because they are needed to fix the problem and the user's own browser is behind the same check as the sessions, which can hold keys too. The page inserts them as text.
- **Schedules:** the run log in the database has them too. It is shown in the browser only, and lies next to the sessions.
- `OneShotPrompt` (titles, Explain) never passes pi's words on.

## MCP servers

`mcp_servers.go` lets the Settings page edit `<agentDir>/mcp.json`, the user-level MCP configuration that pi (0.99+) reads. pi-web only edits the file. It does not connect to servers, sign in to OAuth servers, or touch a project's `.pi/mcp.json`; those stay with `pi mcp` and `/mcp`.

- **The file is pi's and the user's.** It is parsed into an order-preserving object (`orderedJSON`), and a save rewrites only the keys the form owns (`mcpEditedFields`). Top-level keys such as `$schema` and `autoEnableCodemode`, other servers, and entry fields the form does not edit (`oauth`, `auth`, `toolExposure`, `timeout`, `protocol`) come back out unchanged and in place. `GET` names those entry fields in `keptFields`.
- **Secrets are masked.** `env` and `headers` values reach the browser as `********` unless they are a `${NAME}` reference or a `!command`. A save that sends the mask back keeps the stored value, so editing a server never requires retyping a token and the API never returns one.
- **An unparsable file is never rewritten.** `GET` returns `200` with `configError`, and every `POST` answers `409`, so a hand-edit with a syntax error is not replaced by an empty configuration.
- **Writes** are serialized by `mcpConfigMu`, go through a temp file and rename, follow a symlinked `mcp.json` to its target, keep the mode of an existing file, and create a new one as `0600`.
- **Validation mirrors pi:** names match `[A-Za-z0-9_-]+`, names that differ only in `-`/`_` collide, `transport` is `stdio` (needs `command`) or `http` (needs an http/https `url`), and exposure is one of `codemode`, `deferred`, `direct`, `hidden`. Changing transport drops the other transport's fields, including `oauth` and `auth` when moving to stdio.
- **Running workers are not reloaded.** pi reads `mcp.json` when a session starts, so the page tells the user that changes apply to new sessions, and that `/reload` applies them to an open one. An open session can pick them up earlier: `switch_session`, which the worker sends when the file changed outside pi (an auto-title, a terminal run), also makes pi read `mcp.json`. See [chat.md](../sequence-flows/chat.md#reload).

### Diff explanations

Explain sends the displayed patch of one file, or only the marked lines on one side, as JSON data. It labels unchanged lines as context once, rather than sending them as additions and deletions. It does not read another file, send the chat transcript, or run inside the project's working directory. The handler rejects oversized excerpts and known secret-bearing filenames (including the old name of a rename). This is not a generic secret scanner. The model is the session model unless `pi-web:v1:diff:explain-model` is set on the session’s machine. The call goes through `rpc.OneShotPrompt`, as for session titles: pi runs in a temporary directory without a session, tools, skills, context files or MCP. Models registered by the user's extensions work. The code of those extensions runs while they load, but their tools, commands and event handlers stay out. The model thinks as little as it can: pi gets `--thinking off` and raises it when its model list says the model lacks that level. Where the list is wrong, the provider refuses the request; pi-web then tries the next level, up to `medium`, and remembers the one that worked until it restarts. Its errors, which pi-web logs, never repeat what pi or an extension wrote, because that can hold a key. Each POST has a timeout, at most two run concurrently, and cancelling aborts the request. Closing or reopening a stored answer does not call the model.
