# System Overview

## What pi-web Does

pi-web is a local HTTP server that lets you browse and interact with your pi coding-agent sessions in a web browser. It scans `~/.pi/agent/sessions/`, renders a dark-themed UI, and supports live-reloading, chat continuation, and session sharing.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Go 1.26+ |
| Frontend (live app) | Svelte 5 SPA (`web/src/main.js` → `App.svelte`), built by Vite; the session viewer is fully component-driven over a reactive `SessionDataModel`. Go serves a single embedded shell (`internal/ui/embedded/app.html`) + injects bootstrap data |
| Styling | Custom CSS (multi-theme: dark/light/nord/dracula/christmas-2026/2027-new-year/custom) |
| Live Updates | Server-Sent Events (SSE) |
| Terminal | xterm.js over a WebSocket (`coder/websocket`) to a pty (`creack/pty`, `go-pty` on Windows); can be turned off |
| Chat RPC | JSONL over stdin/stdout via `pi --mode rpc` |
| Session Storage | JSONL files on disk; pi-web creates new session files and only appends metadata (`session_info` for rename/auto-title, `label` for entry labels) |
| Local DB | SQLite (`~/.pi/agent/pi-web.sqlite`) for per-project scratchpads, per-session review annotations, project visibility prefs, server-backed user settings, the btw scratch-chat registry, schedules + run history, the chat queue, and diff review comments |
| Auth | Token in query, form or header; browsers then get a signed session cookie (optional on localhost) |

## Component Diagram

```
┌──────────────────────────────────────────────────────────────────────────┐
│                                 Browser                                   │
│                                                                           │
│   ┌──────────────────────────────────────┐  ┌─────────────────────────┐  │
│   │        Svelte 5 SPA (#spa-root)       │  │   EventSource Client    │  │
│   │  main.js → App.svelte (path router)   │  │      /events?id=…       │  │
│   │                                       │  │                         │  │
│   │  / → last used or newest, else        │  │  • reload (session)     │  │
│   │     SessionLayout + onboarding        │  │  • new-session          │  │
│   │  /session → SessionLayout+SessionPage │  │  • status-delta         │  │
│   │  /settings → SettingsPage (Svelte)    │  │  • status-snapshot      │  │
│   │  /schedules → SchedulesPage (Svelte)  │  │  • annotations, btw…    │  │
│   │  shared: CommandPalette, Version UI   │  │                         │  │
│   └──────────────────────────────────────┘  └─────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ HTTP
                                    ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                              HTTP Router                                  │
│                                                                           │
│   GET  /              →  handleIndex      (SPA shell)                    │
│   GET  /session       →  handleSession    (SPA shell)                    │
│   GET  /settings      →  handleSettingsPage (SPA shell)                  │
│   GET  /schedules     →  handleAppShell   (SPA shell, catch-all route)   │
│   GET  /api/session   →  handleApiSession  (JSON)                        │
│   GET  /api/sessions  →  handleApiSessions (JSON list)                   │
│   POST /api/chat      →  handleChat        (multipart or JSON)           │
│   POST /api/chat/cancel → handleCancelChat                               │
│   GET/POST/DELETE/PATCH /api/chat/queue → handleChatQueue (SQLite)       │
│   POST /api/set-model →  handleSetModel                                  │
│   POST /api/set-thinking-level → handleSetThinkingLevel                  │
│   POST /api/new-session / fork-session / clone-session                   │
│   POST /api/rename-session → handleRenameSession                         │
│   POST /api/label-session → handleLabelSessionEntry                      │
│   GET  /api/models    →  handleAvailableModels                           │
│   GET  /api/commands  →  handleCommands       (slash-command palette)    │
│   GET  /api/worker-status → handleWorkerStatus                           │
│   GET  /api/btw / POST /api/btw/new → btw scratch-chats (SQLite, SSE)    │
│   GET  /api/files     →  handleApiFiles       (@mention autocomplete)    │
│   GET  /api/git/info  / POST /api/git/rename-branch                      │
│   GET  /api/git/diff → working-tree diff for the diff modal              │
│   GET/POST/DELETE /api/diff/reviews → diff review comments (SQLite)      │
│   GET/POST /api/scratchpad → scratchpad (SQLite)                         │
│   GET/POST/DELETE /api/annotations → review annotations (SQLite, SSE)    │
│   GET/POST /api/schedules /api/schedule(/run|/runs) → schedules (SQLite) │
│   GET/POST /api/settings → user settings (SQLite, write-through cache)   │
│   GET/POST /api/mcp-servers → pi's user-level mcp.json (file)            │
│   GET/POST /api/projects → project visibility prefs (SQLite)             │
│   GET  /api/sounds  /  GET /sounds/…   (notification sounds)             │
│   GET  /events        →  handleEvents        (SSE)                       │
│   GET  /api/recent-locations → handleRecentLocations                     │
│   GET  /custom-themes.css → handleCustomThemes                           │
│   GET  /themes/<name>.css  (user + seasonal themes)  /  /api/themes      │
│   /api/push/{vapid,subscribe,unsubscribe}  (web-push, optional)         │
│   /api/{version,check-update,update,restart} (self-update, optional)    │
│   /api/terminals, /api/terminals/socket → shells (WebSocket, optional)   │
│   GET  /metrics / /api/metrics → worker metrics dashboard (gopsutil)    │
│   GET/POST /api/previews → previews of running apps (file)                │
│   /api/machines, /api/machine-info, /m/<id>/… → other machines (proxy)   │
│   PWA: /manifest.webmanifest, /sw.js, /icon.svg, /cat.webm, …           │
│   GET  /static/…      →  embedded Vite assets                            │
│                                                                           │
│   All handlers wrapped with auth.Middleware (token check)                │
└──────────────────────────────────────────────────────────────────────────┘
                                    │
         ┌──────────────────────────┼──────────────────────────┐
         │                          │                          │
         ▼                          ▼                          ▼
   ┌──────────┐            ┌──────────────┐           ┌──────────────┐
   │ Sessions │            │    Chat      │           │   File       │
   │  Cache   │            │   Workers    │           │  Watchers    │
   │          │            │              │           │              │
   │ LoadAll  │            │ Manager      │           │ fsnotify     │
   │ ParseFile│            │  ├─ worker   │           │  ├─ debounce │
   │ Resolve  │            │  ├─ reap     │           │  └─ fallback │
   │ Create   │            │  └─ status   │           │ polling      │
   └──────────┘            └──────────────┘           └──────────────┘
                                    │
                                    ▼
   ┌──────────────────────────────────────────────────────────────────┐
   │                    External Processes                             │
   │                                                                   │
   │   pi --mode rpc          (per-session chat worker subprocess)     │
   │                                                                   │
   └──────────────────────────────────────────────────────────────────┘
```

## Network Binding

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   --host flag   │──────────────────────▶│  127.0.0.1      │
│   (override)    │                       │  (default)      │
└─────────────────┘                       └─────────────────┘
         │
         ▼
   Non-loopback →  PI_WEB_TOKEN required  (or --insecure)
   Loopback     →  Auth optional
   No token     →  only names known to be this computer's, see backend.md

When no --host override is supplied, Tailscale is running, and
`PI_WEB_TOKEN` is set, pi-web also configures Tailscale Serve:

    tailscale serve --bg --https=<port> http://127.0.0.1:<port>

Tailscale owns HTTPS/certificates and exposes the app at the node's MagicDNS
name, while pi-web itself continues listening only on localhost.
```

## Session Directory Layout

```
~/.pi/agent/
├── sessions/
│   ├── --project-name--/
│   │   ├── 2026-01-15T10-30-00.000Z_a1b2c3d4.jsonl
│   │   ├── 2026-01-15T11-00-00.000Z_e5f6g7h8.jsonl
│   │   └── …
│   └── --home-me-other--/
│       └── …
├── session-status/
│   ├── 2026-01-15T10-30-00.000Z_a1b2c3d4.jsonl   ← pi-web extension in terminal pi writes here
│   └── …
├── pi-web.sqlite           ← scratchpads, annotations, review comments, project prefs, settings, btw registry, schedules, chat queue
└── pi-web/
    ├── pi-web-state.json       ← regular server state + lock
    ├── pi-web-state-dev.json   ← development state + lock (while running)
    ├── session-key             ← signs the browsers' session cookies, mode 0600 (with a token)
    ├── previews.json           ← previews of running apps, and the ports published for them, mode 0600 (once used)
    ├── machines.json           ← other machines and their tokens, mode 0600 (when added)
    ├── custom-themes.css       ← optional legacy "Custom" theme
    ├── themes/<name>.css       ← user themes, one file each
    ├── vapid.json          ← web-push VAPID keys (when push enabled)
    └── push-subs.json      ← web-push subscriptions (when push enabled)
```

## Project Visibility

Project filtering is an **opt-in master switch**, stored in the `app_settings`
SQLite table (`project_filter_enabled`, default **off**). Per-project enable
state lives in the `project_prefs` table. Both are server-side, so they sync
across devices. See `internal/server/projects.go`.

- **Filter off (default):** every session shows; new sessions (web- or
  terminal-created) appear immediately, exactly like before the feature existed.
- **Filter on:** the index only renders sessions whose project is **enabled** —
  an allowlist. Projects discovered after the table is first seeded default to
  hidden, so one-off folders stay out of view.
- **First seed** (empty `project_prefs`): every discovered project is enabled, so
  turning the filter on doesn't blank the homepage.
- **Registering** a folder path (`action: register`) pre-approves it so sessions
  that later land there show immediately, even before any session exists.
- Filtering is applied server-side in both `handleIndex` and `handleApiSessions`
  (no client flash) and is a no-op while the master switch is off. Manage via the
  index menu → **Manage Projects** (search, select/deselect-all, register, and the
  filter switch), backed by `GET/POST /api/projects`.
- The session sidebar (Projects tab and the Sessions tab's project switcher)
  applies the same allowlist in the browser, from the `enabled` and
  `filterEnabled` values in the live session index — except the current session's
  project, which is always included so the project you are in never disappears.
  The Manage Projects modal keeps seeing every project.
- **Hide** in a project's ⋮ menu (`action: hide`) takes one project out of the
  lists and leaves the others as they are. While the filter is off every project
  shows, whatever its row says, so this enables all the others and turns the
  filter on. It then also sets `project_filter_shows_new`, and projects that come
  later are shown. Turning the filter on, or Deselect all, in Manage Projects
  clears that.
- Removing a hidden project that has sessions keeps its row, so that it stays hidden.
- Hiding deletes and stops nothing, also when sessions run there, so it does not
  ask; the toast says so and has Undo. The open session's project stays, with a
  mark and **Show** in its menu, until the user opens another project. The list of
  each machine ends with how many projects are hidden, which opens Manage Projects
  on that machine.

## Archive

Sessions and whole projects can be archived from the ⋮ menu on each row in the
session sidebar (Projects and Sessions tabs), next to Rename (sessions only) and
Delete. The project menu also has New, which starts a session in that project, and Hide (see above).
Archiving moves the `.jsonl` file from
`<agentDir>/sessions/<project-dir>/` to `<agentDir>/archives/<project-dir>/`;
unarchiving moves it back. pi never reads `archives/`, so archived sessions drop
out of every pi and pi-web listing. Delete asks for confirmation in the in-app `ConfirmDialog` and removes
the file permanently. It also removes what the app database holds for the session
(queued messages, annotations, diff review comments); archiving keeps those so
they return with the session. When a whole-project action cannot move or delete
some of its sessions, the rest still go through and the sidebar says how many
were left behind. The Projects tab ends with an always-visible **Archive**
row (not subject to the project filter) that expands inline to the archived
projects and sessions, each with Unarchive and Delete. See
`internal/server/archive.go` and `web/src/session/sidebar-actions.svelte.js`.

## Startup Order

1. Parse CLI flags (`-p`, `-host`, `-o`, `-insecure`, `-version`) and detect internal `PI_WEB_DEV=1` development mode
2. Make the sessions directory if pi has not yet (never one that `PI_CODING_AGENT_DIR` names and that is missing)
3. Determine bind host (flag → localhost)
4. Enforce auth for explicit non-loopback binds
5. Build `server.Deps` (renderers, cache, workers, auth)
6. Create `Server` → opens SQLite, starts file watcher + status watcher + sweeper, and (unless in development mode) the schedule loop + chat-queue drainer
7. Register routes on `http.ServeMux`
8. Load Vite manifest and register static assets
9. Optionally configure Tailscale Serve HTTPS for localhost
10. Bind the address, print it, then write and lock the regular state file, or `pi-web-state-dev.json` in development mode
11. Optionally open browser
12. Warm models cache (async)
13. Start `http.Server` with timeouts; graceful shutdown on `SIGINT`/`SIGTERM`

The internal development mode shares session files and SQLite data but disables
the autonomous scheduler, chat-queue drainer, auto-titler, and push delivery.
This allows `make dev` to run on port `31416` beside the installed server on
`31415` without duplicating background side effects. Regular release behavior
and its single-instance lock remain unchanged, and its state file stays
authoritative for `/web` and `/remote` discovery.
