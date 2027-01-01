# Architecture Documentation

This directory contains the architecture documentation for **pi-web**, a local web viewer for pi coding-agent sessions.

## Documents

| Document | Description |
|----------|-------------|
| [system-overview.md](./system-overview.md) | High-level system architecture, component diagram, and tech stack |
| [backend.md](./backend.md) | Go backend: packages, responsibilities, and key types |
| [frontend.md](./frontend.md) | Frontend architecture: Svelte SPA, Vite build and embedded shell |
| [data-flow.md](./data-flow.md) | Session file format, data model, and storage layout |
| [machines.md](./machines.md) | Using the sessions on your other machines from one pi-web |
| [remote-control.md](./remote-control.md) | Using this pi-web from the piremotecontrol website, over one outgoing connection |
| [machine-control.md](./machine-control.md) | Work that another computer of the account asks for. Off; the website does not offer it yet |
| [telegram.md](./telegram.md) | The Telegram bot: who may write to it, its token, and the way of a message |
| [running-sessions.md](./running-sessions.md) | How a response goes on while pi-web restarts: the keeper of pis and its lines |
| [terminal.md](./terminal.md) | The shell in the browser: who may open it, its socket and its lifetime |

## Architecture at a Glance

```
┌─────────────────────────────────────────────────────────────────────┐
│                           Browser                                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────────┐  │
│  │ / /session  │  │ /settings   │  │      SSE /events            │  │
│  │ /schedules  │  │  Svelte SPA │  │   Live reload + status      │  │
│  │ Svelte SPA  │  │             │  │        updates              │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼ HTTP
┌─────────────────────────────────────────────────────────────────────┐
│                        pi-web HTTP Server                            │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌──────────────────┐  │
│  │   Auth     │ │  Handlers  │ │   SSE      │ │  File Watcher    │  │
│  │Middleware  │ │  (server)  │ │ (events)   │ │ (fsnotify/poll)  │  │
│  └────────────┘ └────────────┘ └────────────┘ └──────────────────┘  │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌──────────────────┐  │
│  │  Sessions  │ │  Workers   │ │   RPC      │ │  Machines        │  │
│  │  (cache)   │ │  (manager) │ │  (pi CLI)  │ │  (proxy)         │  │
│  └────────────┘ └────────────┘ └────────────┘ └──────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼ filesystem
┌─────────────────────────────────────────────────────────────────────┐
│                    ~/.pi/agent/sessions/                             │
│         Project dirs  →  JSONL session files                         │
│         (--name--)        (timestamp_uuid.jsonl)                     │
└─────────────────────────────────────────────────────────────────────┘
```

## Key Design Decisions

1. **Append-only session metadata**: pi-web reads from `~/.pi/agent/sessions/` and avoids rewriting session history. New sessions can be created via the web UI; rename and auto-title append a `session_info` metadata line, and entry labels append a `label` line, to the existing JSONL file.

2. **Live updates via SSE**: The browser opens an EventSource connection. The server watches session files via `fsnotify` (with polling fallback) and pushes `reload` events; session pages fetch `/api/session` to reconcile canonical JSONL entries. Browser chat can also receive best-effort `chat-preview` SSE events before JSONL reconciliation.

3. **Chat via RPC workers**: Each session gets a dedicated `pi --mode rpc` subprocess. Workers are cached and reaped after 10 minutes of idle time.

4. **Single Svelte SPA**: All live browser routes (`/`, `/session`, `/settings`, `/schedules`, `/insights`) are Svelte 5 components built by Vite and served by one embedded shell (`internal/ui/embedded/app.html`). The pre-auth token prompt is the only other HTML page, rendered by the Go auth middleware.

5. **Security**: Token-based auth (`PI_WEB_TOKEN`) is required when binding to non-loopback addresses (e.g., Tailscale).
