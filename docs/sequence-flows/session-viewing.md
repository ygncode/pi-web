# Sequence Flow: Viewing a Session

This flow covers opening a session: `/` (which opens the one [last used on this device](../architecture/frontend.md#starting-the-app)), a sidebar or command-palette link, or visiting `/session?id=…` directly.

## Sequence Diagram

```txt
Browser ── GET /session?id=abc ──▶ Server
Server  ── render SPA shell ─────▶ Browser
Browser ── GET /api/session?id=abc ──▶ Server
Server  ── cache.Resolve + ParseFile ─▶ sessions
Server  ◀─ Session struct ─────────── sessions
Browser ◀─ JSON session payload ───── Server
Browser ── GET /events?id=abc ──────▶ Server (SSE)
```

## Step-by-Step

### 1. Browser Route Shell

`GET /session?id=...` is handled by `handleSession`, which serves the single SPA shell (`internal/ui/embedded/app.html`) through `ui.RenderAppShell`. The shell loads the hashed Vite/Svelte SPA entrypoint from `web/dist/.vite/manifest.json`.

### 2. Session Route Data

`web/src/routes/SessionPage.svelte` calls `loadSessionPageState()` (`web/src/routes/session-page-data.js`), which takes the first source available for the page's machine and session id:

1. The `<script id="pi-session-bootstrap">` payload the server embedded in the shell, when it is for this id. The server embeds only its own sessions, so another machine's never come this way. Only the first session load reads it (the element stays in the document), so a later in-app visit uses the newer cached state.
2. The route cache (`readSessionCache`, see [Route cache](../architecture/frontend.md#route-cache)): the payload this SPA last held for the session. No network, and no loading indicator.
3. A prefetch already in flight (`web/src/routes/session-prefetch.js`), started by pointing at a sidebar row or a machine, or by `SessionLayout.svelte` when a session switch begins. A cached session starts none.
4. A fresh fetch:

```txt
GET /api/session?id=<session-id>&paginate=1&outline=later&images=later
```

The route then builds the session payload expected by the existing session rendering/runtime modules and mounts the session UI. A bootstrap or cached payload can be older than the file: when the session SSE stream opens, `LiveReload` runs `catchUpSessionReload`, which asks for the file's entry count and hash and reloads when they differ from the loaded state.

A revisit returns to the entry the user was reading, unless the address links to an entry (`web/src/session/page/reading-position.js`). A user who was at the bottom sees the newest message.

### 3. Session Resolution

`sessions.Cache.Resolve` validates and locates the file, then returns a cached parsed session when the file modtime is unchanged:

```go
func (c *Cache) Resolve(sessionsDir, id string) (ResolvedSession, error) {
    // Validate: must be a basename ending in .jsonl
    if id == "" || filepath.Base(id) != id || filepath.Ext(id) != ".jsonl" {
        return ResolvedSession{}, ErrInvalidSessionID
    }
    // Use the path index or walk all project subdirs to find the file.
    path, err := findPathByFilename(sessionsDir, id)
    // …
}
```

Security: `filepath.Base(id) != id` prevents path traversal.

### 4. Parse Session

`sessions.ParseFile` reads and transforms the JSONL file:

1. Stream file line-by-line with a scanner
2. Unmarshal each JSONL line into `map[string]any`
3. Categorize:
   - `type == "session"` → `sess.Header`
   - `type == "session_info"` → latest metadata such as renamed display title
   - `type == "message"` → increment `MessageCount`, sum `TokenTotal`/`CostTotal`
   - all lines → `sess.Entries`
4. Set display name: latest `session_info.name`, else header `session.name`, else first user message, else filename
5. Set `LastActivity` to latest timestamp (or file modtime as fallback)
6. Check chat availability: if `cwd` from header no longer exists, disable chat

### 5. API Response

`handleApiSession` returns JSON used by the Svelte route and live reload:

```json
{
  "header": { "cwd": "/path/to/project" },
  "entries": [],
  "name": "Session title",
  "total": 123,
  "from": 0,
  "chatAvailable": true,
  "chatDisabledReason": "",
  "model": "...",
  "modelProvider": "...",
  "thinkingLevel": "medium"
}
```

`model`, `modelProvider` and `thinkingLevel` are the last ones in the whole file, also when `entries` is only its end.

The page and the bootstrap in the `/session` HTML use the shorter opening reply: 40 entries, no outline, no pictures of tool results. The page then loads the rest by itself; see [Large sessions](../architecture/backend.md#large-sessions).

With `paginate=1` alone, a session with more than 200 entries (`PI_WEB_LARGE_SESSION_THRESHOLD`) returns only its last 150 entries (`PI_WEB_LARGE_SESSION_TAIL_ENTRIES`), with `from` set to where that tail starts. Such a cut response also carries `outline`: one lightweight stub per entry of the whole session, in file order (`outline.length === total`), marked `"stub": true`. The tree, filters, search and stats stay complete while only the tail is fully loaded. See [Large sessions](../architecture/backend.md#large-sessions) for the stub shape.

`from`/`count` returns an entry window and never an `outline`. The Svelte route and `load-earlier` UI use it to prepend older entries. The full mode (no parameters) returns every entry and no `outline`.

In every mode (and in the bootstrap embedded in the `/session` HTML), entries omit `message.diagnostics` (pi's full request record, repeated every turn) and the `thinkingSignature`/`textSignature` on `message.content[]` blocks. The UI never reads them and they are most of a long session's bytes. `browserEntries` (`internal/server/session_payload.go`) copies only the entry, message, and content blocks it changes, so the shared cached session keeps them.

The header's "Download JSONL" uses `GET /api/session/raw?id=<id>`, which streams the stored file unchanged so pi can still continue a downloaded session.

### 6. SSE Subscription

After session UI initialization, the browser connects to:

```txt
GET /events?id=<session-id>
```

The server:

1. Creates an `sseClient` with buffered channel
2. Sends `:ok\n\n` (SSE comment to confirm connection)
3. Blocks reading from `client.ch` or `r.Context().Done()`

When the session file changes, the file watcher calls `broadcast(sessID, "reload")`. The browser fetches `/api/session`, updates the visible session header and browser `<title>` from the returned `name`, appends new canonical entries, upserts live-rendered entries, and clears any temporary chat preview.

## Rename Flow

**Rename** in the command menu or in a sidebar row's menu asks for the name in the in-app dialog (`askAndRenameSession()` in `web/src/session/sidebar-actions.svelte.js`). An empty or unchanged name sends nothing. Otherwise it calls:

```txt
POST /api/rename-session?id=<session-id>
{ "name": "New title" }
```

The server appends a `session_info` line with the new name. This preserves the append-only rule for existing session files while allowing the cache/API/UI to surface the latest title.
