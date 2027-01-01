# UI Rendering & Frontend Architecture (`internal/ui/` and `web/`)

This document explains how the live Svelte SPA, Go-embedded shell and shared styles fit together.

## Short Version

| Layer / Directory | Purpose |
|---|---|
| `web/` | Client runtime source — Svelte + Vite modules compiled into `web/dist/` and served as `/static/assets/...` |
| `internal/ui/embedded/app.html` | One Go-embedded live SPA shell for browser routes |
| `internal/ui/embedded/styles/` | Shared CSS tokens and page styles used by the SPA shell and PWA CSS routes |

---

## Live App: One SPA Shell

The live app no longer uses separate Go-rendered `index.html`, `settings.html`, or live `session.html` pages. Browser routes are served by `internal/ui/spa_page.go`, which renders:

```txt
internal/ui/embedded/app.html
└── web/src/main.js  (Vite entry)
    └── web/src/App.svelte
        ├── routes/SessionLayout.svelte (/session?id=…, and / onboarding)
        │   └── routes/SessionPage.svelte (per session)
        ├── routes/SettingsPage.svelte  (/settings)
        ├── routes/SchedulesPage.svelte (/schedules)
        └── routes/NotFoundPage.svelte  (any other path)
```

The Go shell intentionally preserves the current PWA-first boot path:

- no-zoom iPhone viewport metadata
- theme boot before first paint
- Window Controls Overlay boot
- manifest/icons/mobile-web-app metadata
- custom themes stylesheet and one stylesheet per user theme
- server-backed font variables
- service worker registration
- Vite hashed SPA asset from `web/dist/.vite/manifest.json`

API, SSE, PWA, static asset, and sound routes remain server-handled.

---

## Stylesheets

The live SPA shell inlines the core CSS needed by all migrated routes:

- `styles/fonts.css`
- `styles/theme.css`
- `styles/index.css`
- `styles/settings.css`
- `styles/schedules.css`
- `styles/insights.css`
- `styles/session.css`
- `styles/menu.css`
- `styles/palette.css`
- `styles/start-logo.css`
- `styles/built-in-look.css`, last: what Dark, Light, Nord and Dracula change besides colors

The inlined CSS is the only delivery path for these files: `internal/ui/pwa.go` serves just the manifest, service worker, icons, fonts, and `cat.webm`. The only standalone stylesheet routes are `/custom-themes.css` and `/themes/<name>.css`: the user's own CSS, and the two seasonal built-in themes (`christmas-2026.css`, `2027-new-year.css`), which are too heavy to inline and are linked only while active.

### The sign-in page

It is not part of the SPA shell and loads nothing of the app. `internal/ui/signin_page.go` renders `embedded/signin.html` in two ways, each with only its own steps:

| | Who writes it | Steps | Theme |
|---|---|---|---|
| `RenderTokenPage` | The auth middleware, for a request without the token | The access token. The form works without JavaScript, then in English | The user's, also one of their own |
| `RenderServiceSignIn` | `cmd/export-web`, as `signin.html` with placeholders for the piremotecontrol website | Email, code, second code | That of the public page that linked here, else the built-in one last used in this browser (Dark, Light, Nord, Dracula), else light or dark as the device, also when that changes |

- **Texts** are the `signIn.*` keys of `en.js`. The Vite build writes them in all languages to `dist/signin-texts.json`, and Go puts them into the page as JSON. The English also stands in the HTML; `signin-page.test.js` compares the two.
- **Theme from the public page:** its links end in `#theme=` and `auto`, `dark`, `light`, `nord` or `dracula`; anything else is ignored. Browsers do not send that part of an address to a server. The page never saves it, so the theme of the account stays as it is.
- **Language:** the built-in one last used in this browser, else the browser's. A custom language is never used, because its texts could say anything.
- **New accounts:** the website fills in `open` or `closed`, and the page says that signing in also creates an account, or that new accounts are by invitation. It must not depend on an address. pi-web's own page has no accounts and neither sentence.
- **Policy:** every script and style needs the nonce of the answer. No `style` attributes, and every form has `method="post"`: without it, a script that fails would leave what was typed in the address.
- What a code of the website's answers means is decided there. A `code` that the page does not know shows the answer's own `error`.

---

## Current Migration State

The SPA owns all live browser routes. The **session viewer is fully Svelte-orchestrated**: the persistent `SessionLayout.svelte` route shell owns the left sidebar for the whole `/session` visit and keys a per-session `SessionPage.svelte` on `?id=`. `SessionPage` creates the reactive `SessionDataModel` (`session/data/session-data.svelte.js`), provides it via context, and renders the session UI as Svelte components (`SessionTree`, `SessionContent`, `SessionInfoHeader`, `RightSidebar` + `ArtifactPanel`/`AnnotationLayer`, `ChatComposer`, `LiveReload`, `CommandMenu`, the modals, `BtwPopup`, `CatGatekeeper`, …). There is **no `session.js` orchestrator anymore** — its glue was distributed into:

- `SessionLayout.svelte`: once-per-visit body classes, stored sidebar layout, drawer overlay, `sessionRuntime.layout`, status SSE and the manage-projects sheet
- `SessionPage.svelte`'s `onMount` (`startSessionPageRuntime()`): per-session bootstrap, `setupSessionUi` (sidebar chrome excluded), content-runtime wiring, header handlers, initial `navigateTo`, annotation-layer init
- `session/session-globals.js`: page-global glue (keyboard shortcuts, done-notifier, visual-viewport/scroll) — returns a disposer
- `session/session-content-runtime.js`: the `afterRender` hook (toggle state + lazy highlight), the delegated copy/fork/label handler, and the download-JSONL action
- `session/lazy-highlight.js`: deferred `highlight.js` pass. `session/highlighter.js` loads highlight.js's common languages, and the file with all of them only for a block that names another one
- `SessionDataModel.reconcile()`: live-reload / load-earlier model reconciliation

The message pane itself is now Svelte components (`SessionContent` → `SessionEntry` → `ToolCall` → `ToolOutput`/`AskQuestion`), with `{@html}` used only for markdown + pre-rendered ANSI tool output. The former runner/renderer modules have been split between owning components and focused helpers: `ChatComposer.svelte` owns the composer runtime with live DOM helpers under `web/src/components/session/chat/`; `LiveReload.svelte` owns the live orchestration while `web/src/session/live/` owns connection/reconnect lifecycle, SSE/reload, follow-scroll, stats, and streaming-preview helpers; the entry renderer is the `<SessionEntry>` family. `web/src/session/chat/` holds pure/shared chat helpers (`chat-api`, `git-api`, `chat-selectors`, `done-notifier`).

Phase 4 is complete: the settings route is also Svelte-orchestrated. There is no sessions list page: `/` opens the session last used on the device or the latest one, or shows `SessionOnboarding.svelte` inside `SessionLayout` before any session exists; `web/src/index/` contains pure data/API helpers only. `SettingsPage.svelte` hydrates settings once and each `components/settings/*Settings.svelte` section owns its controls. Shared live chrome such as the session-list command palette and version modal lives in Svelte components (`CommandPalette.svelte`, `VersionController.svelte`).
