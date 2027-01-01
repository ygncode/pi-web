# Sequence Flow: Artifacts

Artifacts are substantial, self-contained outputs surfaced from a session into
the right-sidebar **Artifacts** tab: files the agent wrote/edited, plus sizeable
fenced code blocks. They are **derived from the transcript at render time** — not
a new message type the agent emits — so the registry is pure and re-runs on every
session reload.

Frontend modules (`web/src/session/artifacts/`):

- `artifact-registry.js` — pure, DOM-free detection → an array of descriptors
- `artifact-filter.js` — pure, DOM-free narrowing of that array by the user's
  Artifacts settings (enable toggle + include-glob list)
- `components/session/ArtifactPanel.svelte` — the right-sidebar panel (list,
  source view, preview, copy/download); the help modal lives in `<RightSidebar>`

`<ArtifactPanel>` collects reactively from the shared model: a `$derived` runs
`collectArtifacts(model.entries)` → `filterArtifacts(...)` (by settings), so the
panel updates on load and on every live-reload (when `model.reconcile()` mutates
`entries`) + on a cross-tab settings change.

## Detection: path-keyed, edit-aware

The registry reconstructs each file's **latest state** by replaying the
*structured* tool calls in order. File artifacts are keyed by **path** (not by
tool-call id), so multiple operations on one file collapse into one card.

| Tool call | Effect on the path-keyed artifact |
|-----------|-----------------------------------|
| `write` `{path, content}` | create the artifact, or replace its content if the path already exists |
| `edit` `{path, edits:[{oldText,newText}]}` | apply each edit (first-match) to the current content; ignored if the path was never written in-session (no baseline) |
| `bash` `{command}` | only plain `mv` / `git mv` / `rm` (see below) rename or remove the artifact, and only once the tool result lands without error |
| `bashExecution` (user-run) | same `mv`/`rm` recognition, gated on `exitCode === 0` |

Sizeable fenced code blocks in assistant text become **snippet** artifacts
(previewable languages always; others only at ≥ `minCodeBlockLines`, default 6).
Snippets are keyed per occurrence, not by path.

### The bash recognizer (and why it's conservative)

`parseFileOps(command)` recognizes only the plain forms — `mv a b`,
`git mv a b`, `mv a b c… dir/`, `rm a b…` — honoring `'…'`/`"…"` quotes. It
**bails entirely** (returns `[]`) if the command contains any shell feature it
won't interpret:

```
UNSAFE_SHELL = /[|&;<>$`*?(){}\n]/
```

So `mv a b && echo`, `sed -i …`, redirects, globs, variables, loops, and
multi-source moves without a directory destination are all left alone. Matches
are by **exact path** against a known artifact, and only applied on success.

The result:

- **write / edit → always accurate** (structured, machine-readable).
- **simple mv / git mv / rm → correctly tracked** (recognized patterns).
- **arbitrary shell → silently skipped** — a file changed via `sed`/redirects can
  go stale. This tradeoff is surfaced to users in the Artifacts **help (?)**
  modal ("changes made through other shell commands … may show an older version
  … check the file on disk").

The list comes from the transcript alone. **HTML, SVG and Markdown files are read from
the disk** when they are selected, wherever they are, so they show what is there now; the
text of the transcript is what remains when the file is gone. Other files show the
transcript's text. A file that no tool call wrote joins the list when the user opens it from
[the chat](./chat-files.md), as does one that the filter hides.

### Descriptor shape

```
{ id, kind: 'code'|'preview', previewType: ''|'html'|'svg'|'markdown',
  title, lang, content, filePath, entryId, anchorId, source }
```

`id` stays stable across edits/renames (it's the first write's `art-<callId>`),
so an artifact's source-view anchor (`artifact-<id>`) and any annotations on it
survive in-place changes.

## Rendering pipeline

```
┌─────────┐   ┌────────────────────┐   ┌──────────────────────────┐
│ session │   │ artifact-registry  │   │ artifact-panel           │
│  .js    │   │ (pure)             │   │ (right-sidebar host)     │
└────┬────┘   └─────────┬──────────┘   └────────────┬─────────────┘
     │ load / reload    │                           │
     │─ collectArtifacts(entries) ─▶                │
     │   [descriptors]  │                           │
     │─ panel.setArtifacts(descriptors) ───────────▶│
     │                  │                           │── render list + selected source
     │                  │                           │   (hljs highlight, lazy)
     │ user clicks list item ──────────────────────▶│── selectArtifact(id) → source view
     │ user clicks "Preview" (preview-kind) ───────▶│── Source ⇄ Preview toggle
```

The list and source view live in the **Artifacts** tab of the right sidebar
(Scratchpad / Artifacts / Annotations switcher in `web/src/session/ui/`). A
count badge reflects the number of artifacts; the help (?) button appears only
on the Artifacts tab.

## Preview (Source ⇄ Preview), and its security model

Previewable artifacts carry a `previewType`. Picking one, in the list or in the chat, shows
the preview. Markdown is also rendered when it is only the first of the list; HTML and SVG
then show their source, so nothing runs by itself. A preview the user opens makes the sidebar wider,
and the source keeps that width: a change moves the text of the chat, and a click on it is lost
when that happens between press and release.


| `previewType` | How it renders |
|---------------|----------------|
| `markdown` | rendered inline via the app's sanitizing markdown parser (strips raw HTML) — no iframe |
| `html`, on the disk | runs as a page with the files beside it, see [chat-files.md](./chat-files.md#html-pages) |
| `html` in a code block or gone from the disk, `svg` | executed in the **locked `<iframe>`** below |

The locked iframe is the load-bearing security boundary for text without a file:

- `sandbox="allow-scripts"` **without** `allow-same-origin` → unique opaque
  origin: no access to the parent DOM, cookies, `localStorage`, or `PI_WEB_TOKEN`.
- The frame loads `/artifact-preview` (`internal/server/artifact_preview.go`), an
  empty page that asks the panel for the file with `postMessage` and writes it into
  itself. The file never becomes part of the parent's HTML.
- That page's `Content-Security-Policy` header lets inline scripts and styles run and
  blocks every load: fetch, images, nested pages, forms, prefetch.
- The app page's own policy has `frame-src 'self'`. It stops the file from taking its
  frame to another address, by script, link or meta refresh. A policy inside the frame
  cannot do that. The frame then shows the browser's own "blocked" page. It can still
  open pi-web's own pages, but its origin stays opaque: it cannot read or use them.
- `Connection-Allowlist: (response-origin)` closes what is left in Chromium versions
  that know this header: WebRTC and links opened in a new tab.
- `X-DNS-Prefetch-Control: off` stops Firefox from looking up the host names of links.

What a file can still send out, measured with Playwright 1.66 (Chromium 160, Firefox 162,
WebKit 27.2). We found no header that closes these:

| Way out | Chromium | Firefox | WebKit |
|---|---|---|---|
| WebRTC: host name lookup and packets to a server the file names | blocked | open | open |
| `preconnect`: host name lookup, in WebKit also a connection | blocked | open | open |
| `target="_blank"` link, clicked by the file's script: host name lookup and a connection, no request | blocked | blocked | open |
| Ctrl+click on a link by the user: opens it in a new tab | blocked | open | blocked |

So a script made for it can still send out the content of its own file in Firefox and
Safari. It cannot reach pi-web, the token or other files.

## Filtering & settings

Two server-backed settings (mirrored to localStorage via `settings-store.js`,
defaults in `internal/server/settings.go`) control what the panel shows:

| Key | Default | Meaning |
|-----|---------|---------|
| `pi-web:v1:artifacts:enabled` | `true` | When `false`, the whole **Artifacts tab is hidden** (and if it was active, the sidebar falls back to Scratchpad). |
| `pi-web:v1:artifacts:include` | `*.md, *.html` | Comma/space-separated glob list. Empty = show everything. |

`filterArtifacts(artifacts, { enabled, include })` (pure) applies them:

- **Disabled** → returns nothing.
- **Empty include** → everything passes (all files + snippets).
- **Non-empty include** → file artifacts are kept only if their path matches a
  pattern; **chat snippets are dropped** (they have no `filePath` to match). This
  is the deliberate "filter hides snippets" rule.

Glob dialect is intentionally simple (not gitignore): a pattern without `/`
matches the **basename** (`*.md`); a pattern with `/` matches the **full path**
(`artifacts/**`); `*` is a non-slash run and `**` spans slashes; a bare `.md`
token is normalized to `*.md`.

The registry itself is unchanged — it always detects everything, so toggling the
filter never loses data. When the include list hides detected artifacts, the
panel's empty state shows a count + a link to Settings rather than a bare "no
artifacts" message. Settings live in the **Artifacts** section of the Svelte
`/settings` route (`web/src/routes/SettingsPage.svelte`).

## Annotating artifacts

The source `<pre>` carries `id="artifact-<id>"`, making it an annotation anchor.
The annotation layer registers the artifact panel host as a scope, so selecting
text in an artifact's source works exactly like annotating a transcript message
(offsets are measured against the `<pre>`'s text content). See
[annotations.md](./annotations.md).

---

**E2E coverage:** `e2e/tests/artifacts.spec.ts` covers listing (write + fenced
block), selecting source, the sandboxed HTML preview and its ways out, inline Markdown preview, a
`bash mv` rename collapsing to one card, downloads, the help (?) modal, and a click
on the tab count while it is redrawn. See
[docs/dev/e2e-testing.md](../dev/e2e-testing.md).
