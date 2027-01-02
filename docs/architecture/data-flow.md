# Data Flow & Session File Format

## Session File Format

Sessions are stored as **JSONL** files (one JSON object per line):

```
~/.pi/agent/sessions/--project-name--/
└── 2026-01-15T10-30-00.000Z_a1b2c3d4.jsonl
```

### Example JSONL Content

```jsonl
{"type":"session","version":3,"id":"uuid","timestamp":"2026-01-15T10:30:00Z","cwd":"/Users/me/project","name":"My Session"}
{"type":"message","timestamp":"2026-01-15T10:30:01Z","message":{"role":"user","content":"Hello"}}
{"type":"message","timestamp":"2026-01-15T10:30:05Z","message":{"role":"assistant","content":"Hi!"},"usage":{"totalTokens":42,"cost":{"total":0.0001}}}
{"type":"session_info","timestamp":"2026-01-15T10:30:06Z","name":"Renamed Session"}
{"type":"tool_call","timestamp":"2026-01-15T10:30:06Z","tool":"bash","command":"ls -la"}
{"type":"tool_result","timestamp":"2026-01-15T10:30:07Z","tool":"bash","output":"..."}
{"type":"branch_summary","timestamp":"2026-01-15T10:35:00Z","branch":"main","summary":"..."}
{"type":"compaction","id":"f6g7h8i9","parentId":"e5f6g7h8","timestamp":"2026-01-15T10:40:00Z","summary":"## Goal\n...","firstKeptEntryId":"c3d4e5f6","tokensBefore":150000,"details":{"readFiles":[],"modifiedFiles":[]},"usage":{"input":32000,"output":1200,"totalTokens":33200},"fromHook":false,"systemMessage":{"role":"system","content":"..."}}
```

### Entry Types

| `type` | Description |
|--------|-------------|
| `session` | Header metadata (cwd, name, version, id) |
| `message` | User or assistant message with optional `usage` and `cost` |
| `session_info` | Session metadata update; latest `name` is used as display title |
| `tool_call` | Agent invoked a tool |
| `tool_result` | Tool execution result |
| `bash` / `bash_output` | Shell command and its output |
| `branch_summary` | Summary of work on a git branch |
| `compaction` | Conversation history was compacted: `summary` replaces everything before `firstKeptEntryId` in the model's context; `tokensBefore` is the context size it replaced. The earlier entries stay in the file. pi's estimate of the size afterwards is not stored |
| `model_change` | Model switched mid-session |
| `thinking_level_change` | Thinking level changed mid-session |
| `diff` | Code diff output from edit/tool operations |

### Project Directory Encoding

New sessions are written to the same directory pi itself uses, so pi and SDK
clients that scan for the current project find them. `EncodeProjectName` mirrors
pi's `dist/core/session-manager.js`: strip one leading separator, then map every
`/`, `\` and `:` to `-`:

```go
EncodeProjectName("/home/neven/code/xyz.net") → "--home-neven-code-xyz.net--"
EncodeProjectName(`C:\Users\me\proj`)        → "--C--Users-me-proj--"
```

The mapping is lossy — a literal hyphen is indistinguishable from a separator —
so a directory name is not a reliable source for the path. Reads prefer the
`cwd` in the session JSONL header (`resolveLocation`, `ParseSummary`), the only
lossless record, and fall back to `DecodeProjectName` only for directories with
no valid session header. `DecodeProjectName` still understands the escape
encoding (`__` → `_`, `_-` → `/`) that older pi-web builds wrote, as well as the
pre-escape legacy encoding, so existing directories keep working.

## Parse Flow

```
File on disk
     │
     ▼
sessions.ParseFile(path, dirName, fileName)
     │
     ├──▶ stream file line-by-line
     │
     ├──▶ json.Unmarshal each line
     │        ├──▶ type=="session" → sess.Header
     │        ├──▶ type=="message" → increment MessageCount, sum tokens/cost
     │        ├──▶ type=="session_info" → latest rename/title metadata
     │        └──▶ all types → append to Entries
     │
     ├──▶ Name = latest session_info.name, else session.name, else first user text, else filename
     ├──▶ Model = last message model or last model_change modelId
     ├──▶ ModelProvider = provider for last-known model
     ├──▶ LastActivity = latest timestamp (or file modtime fallback)
     │
     └──▶ ChatAvailable = cwd still exists?
```

## Cache Strategy

`sessions.Cache` avoids re-parsing unchanged files:

```
LoadAll(dir)
    │
    ├──▶ ReadDir all project subdirs
    │
    ├──▶ For each .jsonl file:
    │         ├──▶ Check modtime against cache
    │         ├──▶ MATCH → return cached SessionSummary
    │         └──▶ MISMATCH → parse the new lines + store in cache
    │
    ├──▶ Evict files no longer on disk
    │
    └──▶ SortByActivity (descending by timestamp)
```

**Files are read once.** After a start every open page asks for the list at the same time.
One call of `LoadAll` reads the files, and the others wait for it and take what it found.

**Only new lines are parsed.** The cache keeps, in memory, what the lines read so far
add up to, how many bytes they were, and a hash of those bytes. When a file changed,
`readNewLines` (`internal/sessions/grown_file.go`) hashes that part again and parses
only what follows. Reading and hashing 35 MB takes a few milliseconds; parsing it takes
hundreds. When the hash differs (replaced, rewritten or shortened), everything is
parsed again. A last line without a line end may still be written: it counts when it is
valid JSON, and is read again next time.

`Cache.Resolve` gives the whole session, `Cache.ResolveSummary` only what the list
shows. Requests that need no messages (queue, commands, sending, rename, …) use the
second through `Server.resolveSummary`. Nothing of this is stored on disk, and
`Forget` drops all of it when a session is deleted or moved. Whether chat is possible
is checked on every call, since the folder can disappear without a change of the file.

**Conversations do not stay in memory.** A parsed one takes several times the space of its
file, so the cache frees it five minutes after its last use (`keepConversation`), and the
next use parses the file again. Summaries stay.

## Data Flow: Viewing a Session

```
Browser GET /session?id=<id>
           │
           ▼
    server.handleSession → SPA shell
           │
           ▼
Browser GET /api/session?id=<id>
           │
           ▼
    server.handleApiSession
           │
           ├──▶ sessions.Cache.Resolve → find file path + parse/cache by modtime + size
           │
           ├──▶ sessions.ParseFile → Session struct when cache is stale
           │      (+ a chained hash of every entry's raw line, for ?since)
           │
           └──▶ Write JSON response for SessionPage.svelte, with `hash`
                 (fingerprint of entries [0,total)); ?since=N&hash=H returns
                 only entries[N:] or {reset:true} (entries minus
                 message.diagnostics and content signatures; the cached
                 session is never mutated — only changed maps are copied)
```

"Download JSONL" in the live app navigates to `GET /api/session/raw?id=<id>`,
which streams the stored file unchanged, so the download keeps the fields the
browser payload omits.

## Data Flow: Chat Message

```
Browser POST /api/chat?id=<id>
           │
           ▼
    server.handleChat
           │
           ├──▶ sessions.ResolveByID → Session + Path
           │
           ├──▶ chat.ParseRequest(r)
           │         ├──▶ ParseMultipartForm
           │         ├──▶ Extract text + image files
           │         └──▶ Validate (not empty, image size, mime type)
           │
           ├──▶ workers.Manager.Send(ctx, sessionID, sessionPath, chatReq)
           │         │
           │         ├──▶ Get or create ChatWorker for session
           │         │         └──▶ rpc.NewPiWorkerWithStream(sessionPath, streamSink)
           │         │               ├──▶ exec.Command("pi", "--mode", "rpc")
           │         │               ├──▶ Start subprocess
           │         │               ├──▶ switch_session RPC
           │         │               └──▶ Background goroutines: consume stdout, wait
           │         │
           │         └──▶ worker.Prompt(ctx, chatReq)
           │               ├──▶ BuildPromptCommand (JSONL to stdin)
           │               ├──▶ Await response on pending channel
           │               └──▶ Update status → running
           │
           └──▶ Return {"ok": true, "status": "queued"}
```

## Data Flow: Compact Context

```
Browser POST /api/compact?id=<id>   {"customInstructions": "..."}  (optional)
           │
           ▼
    server.handleCompact
           │
           ├──▶ sessions.ResolveByID → Session + Path (409 when chat is disabled)
           ├──▶ runsOutsidePiWeb? → 409 {reason: "external"}
           ├──▶ workers.Manager.StartCompaction → reserve the session
           │         └──▶ running → 409 {reason: "running"}; compacting → 409 {reason: "compacting"}
           ├──▶ startTask (server-owned, 10 min timeout)
           │         └──▶ worker.Compact → pi `compact` RPC → pi appends the `compaction` entry
           │               └──▶ outcome → `compaction` SSE + `reload`; status running→idle kicks the queue drainer
           └──▶ Return 202 {"ok": true, "status": "compacting"}
```

`POST /api/chat` with the message `/compact [instructions]` takes the same
path instead of sending a prompt. See [compaction.md](../sequence-flows/compaction.md).

## Data Flow: Rename Session

```
Browser POST /api/rename-session?id=<id>
           │
           ▼
    server.handleRenameSession
           │
           ├──▶ Decode JSON body → {"name":"New Name"}
           ├──▶ Resolve session ID → filesystem path
           ├──▶ sessions.RenameSession(path, name, now)
           │         └──▶ Append JSONL line: {"type":"session_info","timestamp":"...","name":"New Name"}
           ├──▶ record modtime + size; broadcast "reload" to session SSE clients
           │      when the modtime advanced or the size changed within one tick
           │
           └──▶ Return {"ok": true, "name": "New Name"}
```

pi-web only ever **appends** metadata to an existing session JSONL file — it never
rewrites existing entries. There are three append paths: browser rename
(`session_info`), auto-titling (`session_info`, marked so a user rename always
wins), and entry labels (`label`). pi goes on from the last line when it
loads a file, so a line linked past pi's newest entry would make pi forget that entry.
Therefore (`internal/workers/session_file.go`):

- While pi-web has a pi for the session, pi writes the name itself (`set_session_name`).
  It cannot mark a title as automatic, so pi-web remembers its own in `auto_titles`.
- pi has no command for labels. pi-web writes them while that pi is idle and held;
  otherwise the page says to set the label later.
- Without a pi, pi-web writes, and none starts meanwhile.
- A pi in a terminal cannot be held. `appendLinked` looks at the file again after writing,
  and writes the line once more when pi has written in between.
 Creating new sessions (including btw, fork,
clone, and schedule runs) writes fresh JSONL files instead.

## Data Flow: Live Reload

```
Editor saves session file
           │
           ▼
    fsnotify detects Write event
           │
           ▼
    debouncer.schedule(path)  (50ms debounce)
           │
           ▼
    Server.recordModTime(sessID, modTime)
           │
           ├──▶ Update fileMod map
           ├──▶ Broadcast "reload" to SSE clients for this sessID
           └──▶ Recompute running status → broadcast status-delta
           │
           ▼
    Browser EventSource receives "reload"
           └──▶ fetch /api/session?since=<loaded end>&hash=<prefix hash>
                │   (reset / error / mismatch → full /api/session)
                └──▶ append/upsert canonical entries and settle preview
```

## Data Flow: Create New Session

```
Browser POST /api/new-session
           │
           ▼
    server.handleNewSession
           │
           ├──▶ Decode JSON body → extract path and optional sourceSessionId
           │
           ├──▶ If sourceSessionId is present, read current worker model/thinking state
           │
           ├──▶ Validate path (absolute, exists or create)
           │
           ├──▶ Encode project name → create directory under sessionsDir
           │
           ├──▶ Generate UUID + timestamp → write fresh JSONL file
           │         └──▶ session header entry only
           │
           ├──▶ Pre-initialize chat worker (EnsureWorker), in the background
           │         ├──▶ So the session page can read default model/thinking level immediately
           │         └──▶ Copy the source session's model/thinking onto the worker with
           │              SetModel / SetThinkingLevel, each only when it differs from what
           │              the worker started on. pi starts a session without messages on
           │              its defaults whatever the file says, so entries written into
           │              the file would be ignored.
           │
           └──▶ Return {"ok": true, "id": <filename>}
```

## Data Flow: Fork Session

```
Browser POST /api/fork-session?id=<sourceId>
           │
           ▼
    server.handleApiForkSession
           │
           ├──▶ Decode JSON body → {"entryId": "..."}
           ├──▶ Resolve source session ID → filesystem path
           ├──▶ sessions.ForkSessionFile(sessionsDir, sourcePath, entryId, now)
           │         ├──▶ Parse source session into by-ID map
           │         ├──▶ Walk from entryId back to root (via parentId)
           │         ├──▶ Reverse to chronological order
           │         ├──▶ Create new session header with parentSession reference + forkedFrom
           │         └──▶ Write new JSONL file in same project directory
           ├──▶ Initialize worker for the new session (async)
           │
           └──▶ Return {"ok": true, "id": <newFilename>}
```

## Data Flow: Clone Session

```
Browser POST /api/clone-session?id=<sourceId>
           │
           ▼
    server.handleApiCloneSession
           │
           ├──▶ Decode JSON body → {"leafId": "..."}  (optional, defaults to last entry)
           ├──▶ Resolve source session ID → filesystem path
           ├──▶ sessions.CloneSessionFile(sessionsDir, sourcePath, leafId, now)
           │         ├──▶ Parse source session into by-ID map
           │         ├──▶ Walk from leafId back to root (via parentId)
           │         ├──▶ Reverse to chronological order
           │         ├──▶ Create new session header with parentSession reference
           │         └──▶ Write new JSONL file in same project directory
           ├──▶ Initialize worker for the new session (async)
           │
           └──▶ Return {"ok": true, "id": <newFilename>}
```

## Data Flow: Scratchpad (Notes)

```
Browser GET /api/scratchpad?project=<cwd>[&replaced=1]
           └──▶ {"content": "...", "version": "..."}  (empty text if no notes exist)

Browser POST /api/scratchpad
           {"project", "content", "mode": "replace"|"append", "version"}
           │
           ├──▶ append: added to what is there, in one step
           ├──▶ replace with the present version: saved
           ├──▶ replace with an old version: 409 {"code": "scratchpad_changed", "content", "version"},
           │    nothing is saved
           ├──▶ replace without a version (older page or pi-web-ctl): saved. If a line of the old
           │    text is missing in the new one, the old text is kept, and the answer has a "warning"
           │
           └──▶ {"ok": true, "content", "version"}, and the SSE event "scratchpad" on __all__
                with the same content and version

Every answer and event also has "lastReplaced", the id of the newest kept text (0: none).
```

**The user, other windows and pi change the notes at the same time, and no text may get lost
silently.** The version is a hash of the text (`scratchpadVersion()`), so it does not depend on a
clock, and `pi-web-ctl` can compute it for a pi-web that sends none.

- **The page** (`right-sidebar-scratchpad.js`) sends the version its text is based on. After a 409, or
  a live event while something is unsaved, it merges line by line (`notes-merge.js`) and saves again.
  Changes of different lines need no question. If both changed the same lines, both versions stay in
  the notes between marks, and a notice above says so until the marks are gone.
- **The preview** (`ScratchpadPreview.svelte`) shows notes that have text, with the markdown renderer of
  the chat. The textarea stays in the page and is the only place that holds the text: `onTextChange`
  gives the preview a copy. Once the user is in the textarea, text from elsewhere does not bring the
  preview back. Ticking a task changes one character in the textarea like typing does
  (`scratchpad-tasks.js`), and only if rendering the result shows that exactly this box changed.
  Escape in the textarea shows the preview and focuses it; `i` (`edit-notes`) goes back. Both are handled
  on the sidebar, so `keyboard-nav.js` leaves Escape in this textarea alone.
- **The marks are not translated**, because they are part of the notes: a window in another language
  and pi have to recognise them.
- **Unsaved text** is kept in localStorage per window (`notes-drafts.js`) until it is saved, and the
  next page of the project adds it once that window is gone. Failed saves are tried again every 10 seconds, when the browser is
  online again, and when the page is hidden.
- **The draft always says what the page says**, also after a change was taken back. An older one would
  be saved by the next page and could empty the notes.
- **A save whose answer got lost** may have arrived (`sent`). The page then reads the notes before it
  sends again, does not add that text a second time, and also saves when its own text is back at the
  last saved one: the lost save may have taken out what the user has restored.
- **An older pi-web on another machine** compares no versions. The page then reads the notes right
  before each save and merges, which leaves a gap of one request.
- **Kept texts** (`scratchpads_replaced`): when `lastReplaced` is newer than what the user has closed on
  this device, the page says so above the notes and shows the texts. `pi-web-ctl notes read
  --replaced` prints them. Per project there are the last 20 that somebody else's save replaced, and
  apart from them the last 20 of a writer's own steps, because an older page saves after every pause.
  The server tells an older page from an older `pi-web-ctl` by `mode`, but not two older pages.
