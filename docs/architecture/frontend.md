# Frontend Architecture

pi-web uses a single Vite-built Svelte SPA embedded into the Go binary.

## Vite App Frontend

Built with **Vite + Svelte + JavaScript modules**, embedded into the Go binary.

### Build Pipeline

```txt
web/src/main.js
web/src/App.svelte
web/src/routes/*.svelte
web/src/{components,routes,index,session,settings,shared}/**/*.{svelte,js}
        │
        └──▶ vite build ──▶ web/dist/ ──▶ //go:embed
                              │
                              ▼
                         .vite/manifest.json
```

At startup, `internal/frontend/assets.go` + `web/assets_embed.go` reads `.vite/manifest.json`, validates the `src/main.js` SPA entrypoint, and registers its hashed asset route under `/static/...`. Other hashed chunks are served from the embedded `web/dist/assets/` filesystem with a `Content-Type` chosen by file extension (`.js` → JavaScript, `.css` → `text/css`, fonts/images by type, unknown → `application/octet-stream`); compressible assets (text formats such as JS, CSS, JSON, SVG and HTML, plus WebAssembly `.wasm`) are gzipped once, on their first gzip request, and served gzip only when `Accept-Encoding` allows it (q-values honoured, `gzip;q=0` refused), always with `Vary: Accept-Encoding`; already-compressed images and fonts are served as-is.

## SPA Shell and Routes

The live app is hosted by `internal/ui/embedded/app.html`, rendered by `internal/ui/spa_page.go`. The shell preserves the PWA contract: viewport/no-zoom metadata, theme boot, Window Controls Overlay boot, font variables, custom themes, the server-backed locale (`<html lang>` plus the `#pi-web-settings-boot` JSON script), and service-worker registration.

The shell also injects `<script id="pi-web-settings-boot" type="application/json">` with the server-saved locale and custom languages. Before mounting, `web/src/main.js` calls `applySettingsBoot()` (`web/src/shared/settings-boot.js`), which writes those values into localStorage and seeds i18n from the payload itself (`seedLanguage()`), so the first render uses the saved language even on a fresh origin or when storage writes fail. English is part of the app; the strings of every other built-in language are a file of their own, and `main.js` fetches only the one in use (`loadActiveLocale()`) before it mounts. If that fails the page is in English. Without a DB (`Server.LocaleSettings` reports `ok=false`) nothing is persisted, so the shell omits the boot script and keeps `<html lang="en">`, leaving the browser's local choice in place.

Because the boot tag overwrites localStorage, the language picker and custom-languages save (`LanguageSettings.svelte`) await a successful `POST /api/settings` (`writeSettingAsync`, which also requires the response's `settings` to echo the saved value) before reloading; on failure they stay on the page and show an error. i18n remembers the locale and custom-languages values it was mounted with (`mountedLanguage()`); settings hydration and settings SSE events call `reloadIfLanguageChanged()` (`web/src/shared/settings-live.js`), which reloads once when the server value differs from those, even if storage already holds the new value. An empty locale compares as `en` on both sides; unknown codes compare raw, so neither loops. The server announces a saved language over SSE before it answers the save, so while the page's own save is under way (`holdLanguageReload()`) that reload is left to the save; it happens on the announcement only if the save then fails. `resetI18n()` also restores built-in locales that a custom language had overridden.

Browser routes served by the SPA shell:

- `/` always opens a session; there is no sessions list page. A fresh start of the app opens the one last used on this device, see [Starting the app](#starting-the-app). Inside the app `/` means the most recently active session the sidebar would list (enabled projects, btw chats hidden unless shown), for example after the open session was deleted: `App.svelte` swaps the navigation for that session via `latestSessionUrl()` in `web/src/index/home-view.js`, replacing the history entry (or stepping back when it was pushed from that same session). It asks `/api/sessions?limit=1`, but if that machine's session list is already being loaded (opening the machine menu starts it), whichever names a session first decides. With no session yet, `/` renders `SessionLayout` with an empty `sessionId`, which shows `SessionOnboarding.svelte` (see [First-session onboarding](#first-session-onboarding)).
- `/session?id=…` → `web/src/routes/SessionLayout.svelte` + `SessionPage.svelte`
- `/schedules` → `web/src/routes/SchedulesPage.svelte`, which renders `components/schedules/SchedulesPanel.svelte`; so does Settings → Schedules
- `/insights` → `web/src/routes/InsightsPage.svelte`, for this computer or all machines, never below `/m/<id>`; see [insights.md](insights.md)
- `/settings` → `web/src/routes/SettingsPage.svelte`; `?section=<id>` opens a section, e.g. `appearance`, `defaultModel`, `schedules` or `machineOptions`

An unrecognized browser path renders `NotFoundPage.svelte`. There is **no SPA login route**: when `PI_WEB_TOKEN` is set and a request is unauthenticated, the auth middleware replies with the standalone Go-rendered [sign-in page](../dev/templates-vs-web.md#the-sign-in-page) before the SPA ever loads.

The same pages exist under `/m/<id>/…`, where they use another machine; moving between them is ordinary in-app navigation. Machine-owned requests go through `apiUrl()` and page links through `pageUrl()` from `web/src/shared/machine.js`; see [machines.md](machines.md#frontend). With machines added, the sidebar, Manage Projects and ⌘K can list all of them at once; see [All machines](machines.md#all-machines). Settings and Schedules always cover every machine; see [Settings and schedules](machines.md#settings-and-schedules).

API, SSE, PWA, sound, and static asset routes remain server-handled and are not intercepted by the SPA fallback.

### In-app navigation

`App.svelte` is the router. It wraps `history.pushState`/`replaceState` to dispatch `pi:locationchange` and listens to `popstate`, re-reading `location.pathname`/`search` on each event. Changes in the app all go through `navigate()` in `web/src/shared/navigation.js`, or `history` calls made directly:

- **View transitions.** `routeViewKey()` in `navigation.js` names the view a URL renders: the pathname, plus `?id=` on `/session`. When the route changes and `document.startViewTransition` exists, `syncPath` applies the new route inside `startViewTransition(async () => { …; await tick(); })` and sets `<html data-pi-nav="route">` while it runs. The browser runs that callback with its next frame, which a busy Safari can leave out for seconds, so after 300 ms `skipTransition()` shows the new route without the animation. Otherwise (jsdom, older browsers, `prefers-reduced-motion: reduce`) it updates directly. Route changes reuse the short `pi-page-out`/`pi-page-in` root animation that `@view-transition { navigation: auto; }` already applies to real reloads; `session.css` gives `#sidebar` `view-transition-name: pi-sidebar` so it has its own snapshot. Navigations that keep the key are applied without a transition: FullScreenSheet's same-URL back-button trap, Settings' `?section=` sync, and session `?leafId=` deep links. Reduced motion turns every view-transition animation off (`theme.css`, `session.css`).
- **Session switches.** A session→session navigation (`?id=` or machine change, also through `/`) never animates. `SessionLayout.svelte` keeps the open `<SessionPage>` mounted until the next session's payload is ready (route cache hit, or the `prefetchSession()` request settling), then rekeys it on machine and session id, so the swap is one frame with no blank header or loading state. Building a page blocks the browser, so also a cached session waits until the answer to the tap (closed menu, moved selection) has been painted. The hold is capped at `SWITCH_HOLD_MS` (300ms), by a timer because a hidden tab has no animation frames; a slower load switches anyway and shows `SessionPlaceholder`: the header, with the buttons that need the session disabled, and a loading state. `SessionLayout` renders that one placeholder from the lookup of `/` until the session is there, so the loading state never starts over; `SessionPage` renders nothing meanwhile. The sidebar follows the URL and moves its selection immediately. Because the URL names the next session before the view catches up, nothing inside a `<SessionPage>` reads its session id from `location`: the page gets its machine and session id from `SessionLayout` and copies them once, and the live stream (`LiveReload`), the composer and its selectors, and the copy-link action all take the `sessionId` the page loaded.
- **Delegated link handling.** One `click` listener on `document` (added in `App.svelte` `onMount`, removed on destroy) calls `interceptSpaLinkClick()`. It turns primary, unmodified clicks on same-origin `<a>` links to an SPA route (`/`, `/session`, `/settings`, `/schedules`, `/insights`, checked by the pure `isSpaRouteLink()`) into `navigate()` calls. Links with `target` other than `_self`, `download`, `rel="external"`, same-page hash links, and server routes (`/metrics`, `/api/…`, assets) keep normal browser behaviour. So do events that are already `defaultPrevented`, which is how `handleNavClick` callers opt out. Bare links such as the 404 page's `<a href="/">`, the session error state and links inside `{@html}` translated strings are covered by this handler.
- **Links in messages.** See [Links to sessions in messages](#links-to-sessions-in-messages): their address is corrected before the delegated handler sees the click.
- **Scroll restoration.** `history.scrollRestoration` is `manual`. The wrapped `pushState`/`replaceState` give every entry a `__piNavKey`, merged into its state so other fields such as `{ back }` are kept. The initial entry is tagged with the unwrapped `replaceState`. Before a push or popstate, the outgoing entry's `window.scrollY` is saved under its key. When the view changes, a push scrolls to the top, and Back/Forward restores the saved value after `await tick()`, then again on the next animation frame. Only the window scroll is managed this way. The session content has its own scroller: `session/page/reading-position.js` remembers, per machine and session, the entry the user was reading and returns to it on a revisit. A link to an entry wins over it.

Revisited pages render instantly from an in-memory route cache, then refresh in the background (see [Route cache](#route-cache)).

`/schedules` is opened from the session menu (⋯), whose link pushes `{ back: <origin url> }` as history state (`backState()` in `web/src/shared/navigation.js`) and the Schedules back button returns there; a direct deep link has no state and falls back to `/`. The header has no link to it. Where there is no session menu or it is disabled (onboarding, a session that cannot be shown, a machine that cannot be used), Settings → Schedules shows the same list.

## Starting the app

The installed app opens `/` after it was closed or killed. `openStartSession()` (`web/src/routes/start-session.js`) then replaces the address with that of a session before the app is mounted, so no other session shows first:

1. The session last used on this device, on its machine. `SessionLayout` remembers it when a session has loaded, and again when its window gets the focus or becomes visible, so of several windows the one used last counts. It is never sent to the server.
2. Else the newest session, whose id `handleIndex` puts in the page (`pi-session-bootstrap` without `data`). This is also for `/?newest`, which the links to a machine use in a new tab, and for a reload of `/`.

- `last-session.js` keeps it in IndexedDB (`pi-web-last-session`). localStorage would not do: browsers write it to disk seconds late, so a killed app would open the session before. Blocked storage counts as nothing remembered, and a database that does not answer is given up after a second.
- When the session or its machine is gone (HTTP 404), the address becomes `/` and the newest session opens.
- When its machine is offline, `MachineUnavailable` says so, with the sidebar and "Back to this machine" in reach. The session opens once the machine is back.

### The start logo

The first HTML has the logo (`#start-logo` in `app.html`, `start-logo.css`), which covers the page until there is something to see. It is on every page load and never on moves inside the app. It adds no time: nothing waits for it.

- **It needs no script.** Only `opacity` and `transform` are animated, so it stays smooth while the app loads. The blocks are complete after 0.24 s, less than a usual start, and finish during the fade if the page is ready earlier. With reduced motion it is still.
- **It leaves** (`leaveStartLogo()` in `web/src/shared/start-logo.js`) when the first session or a message is there, and at once on other pages. If the session takes over a second, `uncoverStartLogo()` shows header and sidebar around it, and it moves to the middle of the content column. Until it is gone it stands in for the spinner of `SessionPlaceholder`, whose text screen readers still get. It is removed after its fade, and after a second at the latest: Safari can leave the fade at its start for good.
- **When the start fails** the script in `internal/ui/start_logo.go` puts a message and "Try again" under it: when the app's script does not load, or one of pi-web's own scripts stops with an error before anything is on the page (`main.js` reports a failed mount with `pi:start-failed`; errors of browser extensions do not count), and after 10 seconds in any case. While the app's script is still on its way after 10 seconds, the message only says that it is loading: "Try again" would start the download from zero. The button comes when the script has arrived, or after 40 seconds. It cannot use `t()`, so every start stores the translated texts for the next one. If the server does not answer at all, the browser shows its own error page.
- **The window around it** has the theme's `--body-bg` too, from the `theme-color` tag and the manifest, see [design-system.md](../design/design-system.md#the-color-of-the-app-window).

## Route cache

Navigation destroys the page component, so `web/src/shared/route-cache.js` keeps each page's last state in a module-level `Map` for the SPA's lifetime (never localStorage). It is stale-while-revalidate: a page seeds its `$state` from the cache synchronously at component init, so the first frame shows the previous visit's content with no loading state (window scroll restoration on back/forward needs that content in place), then runs its usual fetch silently and writes the fresh state back on unmount.

- The MCP Servers section (`components/settings/McpServersSettings.svelte`, requests in `settings/mcp-servers.js`) is not a key/value setting: it reads and writes pi's user-level `mcp.json` through `/api/mcp-servers`, so it is not in localStorage, the route cache, or the `settings` SSE event. It loads when the section opens.
- "Your themes" in Appearance (`components/settings/UserThemesSettings.svelte`, requests in `shared/user-themes.js`) is not a key/value setting either: it lists, adds, edits and removes the stylesheets behind `/api/themes`. The theme menu and the toggle take their user themes from the page's `<link data-user-theme>` elements. `App.svelte` subscribes to the `themes` SSE event on every route, so a theme saved anywhere repaints open tabs without a reload. See [design-system.md](../design/design-system.md#3-user-themes).
- `SettingsPage` caches the last server settings per machine; localStorage values override them, since other pages write through localStorage.
- `hydrateSettings()` keeps any setting whose localStorage value changed while its request was in flight (saved by this tab or another one): that value is newer than the reply.
- `SchedulesPanel` caches the schedules, and the models and folders for its editor, by machine id, and refreshes them silently.
- Session payloads use `readSessionCache`/`writeSessionCache`, keyed by machine and session id, which keep the 12 most recently used sessions (payloads can be large). The entry is the raw `/api/session` reply, refreshed on unmount with the live model's entries, outline, `total`, `from`, `hash`, `precedingId` and title. Unsent composer content is kept apart from this, see [Drafts](#drafts). Load order is in [Viewing a session](../sequence-flows/session-viewing.md#2-session-route-data). A cached payload may be stale. `LiveReload`'s catch-up on stream open (`catchUpSessionReload`) compares its `total`/`hash` with the file and reloads when they differ.

## Drafts

Unsent text, images and quotes of the composer, and the text of the btw window, survive leaving the session, a reload and a killed app. `components/session/chat/draft-store.js` decides what is kept, `draft-db.js` stores it in IndexedDB (`pi-web-drafts`).

**Drafts are plain text on the device.** They are not encrypted, and anyone who can use that browser profile can read them. They are never sent to the server, so another device does not have them.

- **When it saves:** 300 ms after the first unsaved change, also during steady typing, and at once when the composer becomes empty, the page is hidden or it goes away. A killed app loses about the last 300 ms, or what was typed before the database opened. `beforeunload` is needed too: on a reload Chromium and WebKit drop what is written in `visibilitychange` or `pagehide`. localStorage would not do: browsers write it to disk late, so a kill loses the last text. It only helps a page that is going away while a write is unfinished, for example because the database is still opening: what is unfinished goes there, images only up to about 3 MB, and the next page moves it to IndexedDB. A larger image is kept if it had been saved before.
- **Windows:** a draft belongs to the window it was typed in, so two windows on one session never overwrite each other. Each window holds a Web Lock for as long as it exists. When it is gone, the next composer opened for that session takes the draft over, in front of what is typed there. Without Web Locks (plain `http` on another address than localhost) a second window gets a copy at once.
- **Messages being sent or queued** are kept apart until the server answers (`startSend()`). The request waits until that is saved (`sendInTurn()`), at most a second: a browser saves one change after the other, so on a slow disk a message could otherwise arrive while its text is still stored as unsent. For at most another second it waits for the answer to the send before it, so that both arrive in order. Stop takes back what still waits (`holdBackSends()`), except messages for the queue. A refusal gives the text back as an ordinary draft. Sometimes nobody can tell whether the message arrived: the app died, the connection broke, or the hub lost the other machine. `wasDelivered()` in `message-delivery.js` then looks in the queue, among the steers that wait in pi (`steering` in `/api/worker-status`, from pi's `queue_update` event) and in the session, for up to 10 seconds while the session is running, because pi takes seconds to start. Found: the text does not come back. Not found, or nothing to be found out: it comes back with a notice to check first (`DraftNotice.svelte`), because it may still arrive, or look different in the session, as an expanded skill does. It stays marked on the device until it is edited or sent again. The btw window does the same.
- **`!` commands:** `isCommand` says that a text starting with `!` may run, `mayHaveRun` that a command whose answer got lost is in it. A draft without the first is a message. A command on its way is kept like a message, with the ID the server knows it by. See [user-commands.md](../sequence-flows/user-commands.md).
- **Copies on the server:** `copies` names the stopped messages whose text is in the draft while they may still be in the queue on the server. Such a draft can be without text. See [chat.md](../sequence-flows/chat.md).
- **Images** are stored as bytes, because WebKit cannot always store a `File`. Above 32 MB per message, the most the server takes, or when storage is full, only the text is kept, and a notice says how many images are missing. The same happens to an image that the browser is still reading when the page goes away.
- **Clean-up:** drafts go when their session is deleted in this browser or their machine is removed from the hub. When the app starts, those older than 30 days and all but the 50 newest are deleted. A session deleted elsewhere leaves its draft until then.
- **Blocked storage** causes no error; drafts then last as long as the page.

A fresh start opens the session last used on this device (see [Starting the app](#starting-the-app)), so usually the one with the draft. Any other draft waits in its own session.

## First-session onboarding

`/` stays in the address bar only when there is no session to open. `App.svelte` then renders `SessionLayout` with `sessionId=""`: the layout mounts the sidebar right away (its lists show their empty state) and renders `SessionOnboarding.svelte` in place of the keyed `SessionPage`. The onboarding has its own session-style header (sidebar toggle, Manage Projects, Schedules, Settings) and a form that creates the first session through `/api/new-session` in a typed or recent folder (`/api/recent-locations`), then navigates to it. A session started elsewhere ends onboarding too: the layout's `__all__` status stream fires `new-session`, and while still on `/` the layout replaces the URL with `latestSessionUrl()`.

`web/src/index/` keeps the pure data/API helpers (`sessions.js`: normalization, date grouping, API calls) used by the sidebar lists, the command palette, the onboarding and `ProjectsModal`.

## Session Viewer (`/session?id=…`)

The route is split into a **persistent layout** and a **per-session page**, so the left sidebar survives session→session navigation:

- `App.svelte` renders `SessionLayout.svelte` for `/session` (and for `/` during onboarding) and passes it the `?id=` from the URL. `SessionLayout` stays mounted for the whole route visit. It owns the `#app` flex row with `#sidebar-overlay`, and renders `SessionTree` (the `#sidebar` tabs plus `#sidebar-resizer`) once, beside a block holding `SessionPage`, keyed by machine and session id. A change of either (sidebar link, back/forward, new session, machine menu) rebuilds only the keyed `SessionPage`. The sidebar keeps its active tab, expanded projects, scroll position and fetched lists, and its lists receive the new `cwd`/`currentSessionId` as props.
- Set up once per visit by `SessionLayout`, and torn down when leaving `/session`: the `pi-session-page` body classes, the stored sidebar width and collapsed state (`applyStoredSessionLayout`), the drawer overlay wiring, `sessionRuntime.layout` (`isMobileLayout`/`closeSidebar`, used by the sidebar lists to close the mobile drawer), the index-wide SSE stream of the page's machine, which fills `machineSessions(id)`: running sessions and the live session index (shared with each session's `CommandMenu`), and the manage-projects sheet (`ProjectsModal`). The sheet is opened from the per-session header, and every successful update refreshes the session index. `SessionTree` provides `sessionRuntime.sidebar.showOutline()` for Outline in the session menu, attaches `setupSidebarResize` on mount (with dispose), and its hide/close buttons, `#tree-search` and filter buttons use Svelte handlers. That way the long-lived elements carry exactly one set of listeners however many sessions are visited.
- The sidebar's `cwd` is only known once a session payload loads. `SessionPage` reports `{ machineId, sessionId, cwd, model }` through `onSessionReady`, and `SessionLayout` keeps the machine's previous `cwd` until then. The sidebar first appears with the first loaded session, or when that failed or takes over a second (or at once during onboarding or when the machine cannot be used, as there is no session to wait for). The OUTLINE tab renders `SessionTreeNodes` for the session passed as `outline`; its machine and session id come with the model, because the address may already name the next one. `SessionPage` withdraws that model on unmount (`onSessionLeave`), so while the next session loads the outline is empty rather than showing the previous tree.

`SessionPage.svelte` (one instance per session) fetches session JSON from `/api/session?id=…` and **orchestrates the per-session viewer as Svelte components**. It creates the reactive `SessionDataModel` once, provides it via context, and installs the live session runtime context (`model`, navigator, `navigateTo`, `reconcileEntries`, content runtime) before child components mount. Live components read that explicit runtime context instead of `window.__pi*` aliases. `SessionPage`'s `onMount` runs `startSessionPageRuntime()` (bootstrap, `setupSessionUi` with `sidebarControls: false`, content-runtime wiring, header handlers, initial nav) and `setupSessionGlobals()` (page-global glue). All of these return disposers that run when the session unmounts. While it loads, `SessionLayout` shows `SessionPlaceholder` (header and content column) in its place; after an error ("back to sessions") `SessionPage` renders one itself. The sidebar and header stay usable. Once loaded it renders `SessionShell`: the header (whose `#tree-toggle` uses a Svelte handler), command menu, live reload, `#content-container`, right sidebar and modals, all inside the layout's `#app`. Annotation wiring is declarative: `SessionShell` passes the annotation config to `<AnnotationLayer>` as props (via `<RightSidebar>`) rather than an imperative `init()` up-call. There is **no `session.js` orchestrator**; see `docs/dev/templates-vs-web.md` § Current Migration State.

The message pane is rendered by Svelte components (no string-building renderer): `SessionContent` → `SessionEntry` → `ToolCall` → `ToolOutput`/`AskQuestion` (and `ActivityLine` in the activity view), with `{@html}` used only for markdown + pre-rendered ANSI tool output. Other session UI components: `SessionLayout` (route), `SessionTree`/`SessionSidebarProjects`/`SessionSidebarSessions`/`SessionTreeNodes`/`TreeNode`, `SessionInfoHeader`, `SessionHeader` (+ `SessionHeaderLeft`, which `SessionPlaceholder` and `SessionOnboarding` show too, and `SessionHeaderRight`, which `SessionPlaceholder` shows too), `RightSidebar` (+ `ArtifactPanel`, `AnnotationLayer`), `ChatComposer` (+ `ChatToolbar`/`QueuePanel`/`ExtensionStatusBar`/`ContextUsage`/`GitFooter`; `ContextUsage` is the context ring and its popover with the **Compact context** action, see [compaction.md](../sequence-flows/compaction.md)), `LiveReload`, `LiveCommands` (`!` commands that are not saved yet, see [user-commands.md](../sequence-flows/user-commands.md)), `LoadEarlier`, `CommandMenu`, `ImageModal`, the modals (`ShortcutsModal`/`ModelUsageModal`/`ForkModal`/`LabelModal`/`DiffModal`/`ShareDialog`), `BtwPopup`, `CatGatekeeper`. `FullScreenSheet` hosts most modals: on mobile (≤ 900px) every sheet has the same header, a plain title and a 44px close-X; on desktop it is a dialog whose header has a back link and, unless `showClose={false}`, a small X. While its `locked` prop is true nothing closes it, also not the back gesture. The left sidebar tabs between projects, sessions in one selected project, and the active session's message outline. All session lists read one live store and fetch nothing themselves (see [Live session index](#live-session-index)). The Projects tab lists every project with the current one first; an expanded folder shows six sessions, one more than fits in its list, and six more each time that list is scrolled to the end. Project rows show the shared animated running indicator when any child session is active. The Sessions project card opens a searchable project switcher; selecting a project reloads only that tab's session list and leaves the viewed session unchanged. The Sessions tab pages the store 20 at a time and searches it on name, project, model and session UUID. Project and session rows in the Projects and Sessions tabs carry a ⋮ `RowMenu` (Rename for sessions, Archive, Delete…), driven by `web/src/session/sidebar-actions.svelte.js`; the Projects tab ends with the always-visible `SidebarArchive` section that lists `/api/archive` inline with Unarchive/Delete. The sidebar is 280px wide until its edge is dragged; a double-click on the edge goes back to that. The drawer (≤ 900px) is always 400px wide, or the whole screen on phones; a dragged width does not change it. When the tab bar has 380px of usable width or less, the tabs show their names without icons. Below 260px, and in Filipino, Japanese and Burmese, whose names are too long for that, only the open tab shows its name; the others keep their icon, tooltip, and accessible name (`e2e/tests/sidebar-tabs.spec.ts`). With several machines the Sessions footer shows only the numbers of its count, to leave room for the machine button. All three tabs end with a matching count footer; the Projects footer also links to `/settings`, and the Sessions footer also owns the previous/next page controls. The old runners/renderers have been replaced by Svelte components plus focused helpers: `web/src/session/` holds the reactive model, pure helpers, live-only helpers, and a few shared utilities:

- `data/` — payload decoding + the reactive `SessionDataModel` (`session-data.svelte.js`, the single source of truth: entries/lookups/tree/active-path/view-state, `reconcile()`)
- `tree/`, `render/`, `navigation/` — **pure** tree/format/markdown/navigation helpers consumed by the Svelte components. The message renderer is now `<SessionEntry>`/`<ToolCall>`; `render/` keeps `session-format`, `markdown`, `entry-format`, `session-entry-actions` (download/copy link)
- `session-globals.js`, `session-content-runtime.js`, `lazy-highlight.js` — the relocated live glue (see above)
- `chat/` — **pure/shared helpers**: `chat-api` + `git-api` (fetch wrappers), `chat-selectors` (pure model/thinking helpers), `diff-api` + `diff-review` (diff modal data + review comments), `done-notifier` (shared notification/sound/push util, also used by the settings page). Live composer DOM helpers live under `web/src/components/session/chat/`, wired together by `chat-composer-runtime.js` (`runChatComposer`, mounted by `<ChatComposer>`).
- `live/` — live-only helpers used by `<LiveReload>`: `live-connection.js` (SSE connection/reconnect lifecycle), `live-events.js` (SSE/reload primitives), `live-scroll.js` (low-level scroll primitives), `live-follow.js` (`createFollowScrollController` — follow-mode decision state + follow button), `live-incremental.js` (pure planning/merging for append-only live updates, see [Live reload](../sequence-flows/live-reload.md)), and `chat-preview.js` (streaming-preview helper, also used by `<BtwPopup>`), and `load-entries.js` (the one loader for earlier entries, see [Long sessions](#long-sessions-outline-stubs-and-loading-on-demand))
- `ui/` — sidebar/search/toggle/session-ui-runner helpers used by `setupSessionUi`, `SessionLayout`/`SessionTree` and `RightSidebar`. The setup helpers return disposers. The persistent layout owns the sidebar chrome, so `setupSessionUi` leaves it alone.
- `activity/` — the activity view, the default: runs of thoughts and tool calls as one line each, with their steps in `StepsPanel.svelte`. See [activity.md](../sequence-flows/activity.md)
- `artifacts/`, `annotations/` — pure registries/filters/ranges + the fetch API wrappers; the panels themselves are `ArtifactPanel.svelte`/`AnnotationLayer.svelte`. A note the server has not confirmed stays in the list, and in this tab's `sessionStorage` (`unsaved-notes.js`), until a list from the server has it or the user deletes it. The browser chooses its id (`newClientId()`), so saving it again after a lost answer creates no second one; new diff comments do the same
- `RightSidebar` also mounts `ProjectFiles.svelte` for the Files tab. All files is a tree (`FileTree.svelte`, its folders in `session/files/folder-tree.svelte.js`): a folder is read when it is opened, never before, and at most three are read at a time. One that is opened again shows what it had while it is read anew, and Refresh reads only the open folders on screen. Arrow keys, Home, End, Enter and Space work as in any ARIA tree; the folder opened last is the one Manage is for. Rows off screen are not drawn (`content-visibility`). The tab cancels superseded searches and reads, and displays changed paths or a file in one frame (`FileFrameBar.svelte` on top): `FileCode.svelte` shows the text with line numbers and syntax colours, and `FileMarkdown.svelte` a markdown file as it reads. On narrow layouts the Files drawer spans the screen. Changes lists staged and unstaged files apart (a file can be in both; one list for an older machine, which sends only `kind`), and marks those the session edited with its own tools. The Review diff action opens the existing repository-wide Diff dialog. When the preview has an edit revision, Edit opens `ProjectFileEditor.svelte`, a sheet laid out like GitHub's editor: path, Cancel and Save on top, then Edit, Preview (markdown) and Changes (`FileDiff.svelte`, the draft against the disk version), indent and wrap choices kept in `localStorage` (`session/files/code-prefs.svelte.js`), and Tab indents until Esc or Ctrl+Shift+M lets it move the focus. The text is CodeMirror 6 (`session/files/code-view.js`, with `diff-view.js` for Changes), which draws only the lines on screen. Nothing of it is in the first page load: Files fetches it with `import()` when a file is opened, and until then the file shows as plain text; the editor sheet and each language are chunks of their own too. A long file's text is read from the editor 250 ms after typing stops, not on each key. Unsaved text and its original revision are kept in `sessionStorage` by machine, session, and path, and restored after reload in the same tab. The Files tab lists unsaved drafts even if their files disappeared. If the disk version changes, overwriting it requires a separate action using that version's revision; the draft is not discarded on a failed save. Shortly after a successful save, an open editor checks once for another writer's changes and warns if it sees them. `ProjectFileActions.svelte` is the sheet behind Manage: new file, new folder, rename and delete for the open file or folder. It is shown only when the server allows changes there, and asks before deleting, with the path. Only empty folders can be deleted.
- `cat-gatekeeper/` — pure timer/storage logic behind `CatGatekeeper.svelte`

### Diff window

`DiffModal.svelte` shows the uncommitted changes one file at a time, or all in one long page. The choice is kept in localStorage. `session/chat/diff-theme.js` gives the renderer (`@pierre/diffs`) a code theme made of pi-web's CSS variables, so the code follows every theme, also user themes, without drawing it again.

- The window is a frame with the list of files on the left and one sheet on the right. The sheet has one bar: file, change by change, columns, the ⋯ menu (`DiffMenu.svelte`) and **Next file**. `FullScreenSheet` gets `showHeader={false}`, so the bars also take over the space for notches and for the title bar of an installed app.
- `chat/diff-files.js` puts the files in order by fixed rules, without a model: source, tests, documents, generated files, deleted files. Source files are in the order of the tree (`fileTree()`: folders first). Everything after source is in the folded group "probably less important", unless no source file changed.
- **Seen** is kept in localStorage per machine and session, with a fingerprint of the file's diff. When the diff changes, the file counts as not seen again.
- `DiffFileList.svelte` is beside the file from 701px. Below that the list and the file each fill the screen, and the back gesture goes from the file to the list first (`onBack` of `FullScreenSheet`).
- Keys: N and P for the next and previous change, J and K for files, S for seen. They are in the registry (`shared/keybindings.js`), so the user can change them. `DiffModal` listens in the capture phase and stops them, because the chat behind it scrolls with J and K. They do nothing in a text field, in a dialog on top, or with ⌘, Ctrl or Alt. While the ⋯ menu is open only the keys it shows work. Chrome takes the focus from a comment box that is scrolled far away. The keys then still do nothing, and the box gets the focus back when it is drawn again (`isWritingOutOfView()`).
- `listChanges()` finds the changes in a patch. The current one has a thin bar beside its line numbers, set again after every drawing (`onPostRender`), because the renderer only draws what is on the screen.
- Unchanged lines are folded. `chat/diff-unfold.js` gets the file's diff with every line (`/api/git/diff?file=`) and gives the renderer the same changes with the lines around them. The open file loads them at once, because only then the renderer knows what is below the last change; in the long page they load on the first click. When the file no longer fits the diff on the screen, or a line outside the changes is not the same on both sides, nothing is unfolded and a message says so. `prepareFolds()` translates the renderer's text and makes the whole fold one button. Comments on unfolded lines count as outside the changes.
- `chat/diff-renderer-fix.js` changes one method of the renderer: while scrolling it dropped a comment or the last fold when that was below the last line it kept. `package.json` therefore names the exact version of `@pierre/diffs`. Check whether the change is still needed when you update it. The renderer also ignores presses while it scrolls and for 120 ms after it, unless `pointerEventsOnScroll` is set, as it is here.
- One `CodeView` serves both views; only its items change. The text of open comment boxes is kept in `composers`, because a box is rebuilt whenever its file is shown again. A draft stays until the server confirms Save or the user cancels. The send button is there only when there is a saved comment and no draft. Comments whose line is no longer in the diff are listed above it, so that they can be removed. When the comments cannot be loaded, a message says so and offers to try again. Without any changed file (all committed, no repository, or the diff failed to load) the sheet lists all saved comments with Delete and the send button. A folded folder or group shows the draft and the number of comments of the files in it.

Explain can be used on the displayed file or on marked lines. It does not run on open, refresh, navigation, or when the diff changes. Results are stored in the tab’s session storage, per session and machine, with the fingerprint of the file diff. The next time a diff is fetched, a changed fingerprint marks the prior explanation as out of date. The per-machine model override lives under Settings → Diff review.

### Links to sessions in messages

Agents link to sessions with an address of their own computer, such as `http://127.0.0.1:31415/session?id=…`, which leads nowhere from a phone. `watchSessionLinks()` in `web/src/session/session-links.js` (started by `SessionShell`) replaces the `href` of such a link in rendered Markdown (messages, the streaming preview, btw, Markdown artifacts) when it is pointed at, focused or pressed. The delegated handler then switches in place, and a new tab or a copied link gets an address that works on this device.

Message text is untrusted, so `resolveSessionLink()` accepts only `/session` or `/m/<id>/session` with a `.jsonl` id, keeps only `id`, `leafId` and `targetId`, and only for these addresses:

| Address in the link | Session on |
|---|---|
| The page's own origin, or one in `<meta name="pi-web-addresses">` | This pi-web, or the machine in `/m/<id>/` |
| A machine's URL from `/api/machines`, without `/m/` | That machine |
| Loopback, in text from another machine, with the port of that machine's URL | That machine |
| Relative | The machine the text is from, or the one in `/m/<id>/` |

The server writes the meta tag (`ownAddresses()` in `internal/app/network.go`): where it listens and its Tailscale URL. `127.0.0.1`, `localhost` and `[::1]` count as one host, always with the port. Every other link is left alone. Until `/api/machines` has answered, links with a machine's own URL are too.

A link to the session that is already open goes to its entry with `openEntry()`, because the router keeps the page.

### Long sessions: outline stubs and loading on demand

A long session opens in three parts, so that the chat shows as early as possible. The opening reply has the last 40 entries. Then `loadRest` (`session/page/load-rest.js`) loads the entries back to `tailFrom` (150 in all) in pieces of 40, so that showing them never blocks the page for long, and after them the outline. It keeps the place on screen, tries again after an error, and does nothing when an older pi-web sent everything at once. Until the outline is there (`model.isOutlineMissing`), the Outline tab shows `.outline-loading`, and the totals above the chat show `…`, since counting only the loaded part would be wrong. Whatever needs the outline, such as a link to an old message, waits for `loadOutline()`; callers share one request.

Everything that arrives late is put next to what the page holds at that moment, never next to what it held when it asked: answers, earlier entries and the outline can overtake each other. A live update merges and reconciles without an `await` in between for the same reason.

`SessionTreeNodes` has only the rows of the outline in the page that are on screen, and 20
more above and below. Thousands of rows made every live update slow. Each row is one line
of the height `--tree-row`, and `.tree-rows` is as high as all of them together, so the
scrollbar is right; do not give a row another height. The open entry is scrolled to by its
calculated place, since its row may not exist yet. While another tab is open there are no
rows at all. The status line below is always there. In e2e tests `outlineIds()` scrolls
through the outline and returns all of it.

Pictures of tool results come without data. `use:resultImage` (`session/render/result-image.js`) is the one place that gives such an `<img>` its address: an empty picture of the same size first, and the real one, through `loadResultImages`, once it is near the screen.

The payload holds the newest entries in full (`entries`, starting at file index `from`) plus `outline`: one stub per entry of the whole session (same shape as an entry, `stub: true`, content cut to a short preview). `SessionDataModel.mergedEntries` is the outline with every loaded entry substituted for its stub; the Outline tree, filters, search, entry count and `SessionInfoHeader` stats run on it, so they cover the whole session. The message pane (`activePath`, `byId`), artifacts and context usage read full `entries` only, so a stub is never rendered as content. Full entries are fetched on demand by `session/live/load-entries.js` (`/api/session?id=…&from=N&count=K`, reconciled in front of what is loaded), which has three callers. `LoadEarlier` loads the next window. `SessionTree` handles an Outline click: when the root→node path (through to the newest leaf under the node) still has stubs, it loads from the earliest unloaded index up to `model.from`, shows a spinner on that node (`TreeNode`'s `loading`), then navigates; a failed fetch leaves the view where it was and shows `session.outlineLoadFailed` under the tree. `navigateInitially` in `session-page-runtime.js` handles deep links: when `?leafId=…` / `?targetId=…` names an entry outside the loaded range, it loads that range before the first navigation, and falls back to the loaded tail if the fetch fails. The loader is live-only; the export embeds every entry and gets no `outline`. Live updates fetch only entries appended past the loaded end (with their outline stubs) and leave `from` and the outline in place, so a long session stays tail-first while it grows; see [Live reload](../sequence-flows/live-reload.md).

The index + settings Phase 4 migration is complete: those routes are Svelte-orchestrated too, with only pure/API helpers left outside components.

## Live Reload

The session route listens to `/events?id=<sessionId>` via `web/src/session/live/` helpers for:

- `reload` / canonical session updates
- `chat-preview` streaming preview updates
- annotation snapshots

`SessionLayout` listens to `/events?id=__all__` for `new-session`, `status-snapshot`, `status-delta` and `session-index`. While all machines are shown, `/api/machines/events` replaces that stream and also carries the other machines' events, so a page still holds two streams.

## Live session index

`web/src/index/session-index.svelte.js` is the client-side copy of one machine's session list. `machine-sessions.svelte.js` keeps one per machine for the life of the page, together with what runs there. The Sessions tab, Projects tab and ⌘K palette derive their rows from it, so a change shows in all of them at once, sorted by activity, with no spinner and without touching scroll position, open folders, page or search.

- It loads `/api/session-index` once: one small row per session, every known project, and whether the project filter is on. `load()` joins a load under way; `refresh()` asks again after it, for a change made just before the call.
- `session-index` SSE events are then applied in place. Each carries the server's `epoch` and `seq`. The next number is applied; a gap, a new epoch (server restart) or a `reset` reloads the snapshot; an already-seen number is ignored.
- On every connect the server says where it is (`hello`), so a reconnect reloads only when something was missed. It repeats this every 25 s. `status-events.js` reopens a stream that has been silent for 60 s, which is how a slept laptop recovers.
- The archive list is still fetched, but only while it is open, whenever `archiveRevision` changes.

See [live-reload.md](../sequence-flows/live-reload.md#3-session-list-updates) for the event flow.

The [terminal](terminal.md) panel is part of `SessionShell` too, below the composer.

## Shared Frontend Modules

- `web/src/shared/api.js` — JSON fetch helpers
- `web/src/shared/machine.js` — `apiUrl()`/`pageUrl()` for URLs on a machine; `view-machine.svelte.js` — which machine the shell or a view belongs to; `machines-store.svelte.js` holds the hub's list of machines
- `web/src/shared/document-title.js` — `claimTitle()`: which view names the browser tab
- `web/src/shared/status-events.js` — index-wide `__all__` SSE lifecycle, including reopening a silent stream
- `web/src/shared/app-events.js` — named `/events` subscriptions (schedules, scratchpad, themes,
  settings) multiplexed onto one EventSource per topic, so extra consumers do not eat
  the browser's six-connection-per-host budget. A setting saved while that connection was not there comes
  as no event, so the settings are read again each time the server listens for the page: on every
  `status-snapshot`, one request for all listeners. `readSettings()` in `settings-store.js` keeps what is newer
  here than the answer: a value from an event, from another tab, or one this page is saving. A page of another
  machine reads that machine's settings this way, and the hub's when it is shown again; the website has no
  connection for its own settings and is told by `pi:account-changed`
- `web/src/shared/storage.js` — localStorage helpers
- `web/src/shared/escape.js` — HTML escaping
- `web/src/shared/theme.js` — theme toggle (dark/light/nord/dracula/christmas-2026/2027-new-year/custom, then the user's themes); `showTheme()` fetches a seasonal theme's stylesheet before switching to it
- `web/src/shared/user-themes.js` — user themes: `/api/themes` client, and keeping the page's `<link data-user-theme>` stylesheets in step with the `themes` SSE event
- `web/src/shared/version.js` — pure version formatting/changelog/fetch helpers; `VersionController.svelte` owns the update window and fills every `[data-version-row]` (session menu, Settings → About). The window is a dialog of its own on desktop and a `FullScreenSheet` on mobile, locked while an update runs. Above its buttons it says what an update stops, see [machines.md](machines.md#frontend)
- `web/src/shared/seasonal-greeting.js` — which one-time greeting (New Year, January 1 to 3) is due: `greetingFor(now)` picks the occasion from the viewer's clock, `pendingGreeting(settings, now)` drops it when greetings are off or already seen. `SeasonalGreeting.svelte` (mounted once in `App.svelte`) shows it over any page for 7 seconds, never blocks input, and records `pi-web:v1:greetings:seen` on the server when it appears, so it does not replay in another browser. Out of season it makes no request. Live app only: exports never mount `<App>`. To add an occasion, add a row to `OCCASIONS` and its `greeting.<name>.*` strings
- `web/src/shared/confirm-dialog.svelte.js` — `confirmDialog({ title, message, confirmLabel, danger })` resolves true/false; `ConfirmDialog.svelte` (mounted once in `App.svelte`) renders the request. Used for session, project and schedule delete and for fork-from-message. With `input` and `save` it asks for a text instead, as renaming a session does (`askAndRenameSession()`): it stays open until `save(text)` is done and shows its error, so that nothing typed is lost. Page shortcuts do not fire while it is open, and it is cancelled when another session or page opens. Nothing in the app calls the native `confirm()` or `prompt()`
- `web/src/shared/update-notice.js` — a tab that stays open during an update asks for script files that the new pi-web does not have. When an `import()` fails (`vite:preloadError`) and the page's own program answers 404, it offers a reload, once. Without a connection it says nothing. It hears only of parts that are loaded with `import()`, so an old tab that needs none says nothing either
- `web/src/shared/keybindings.js` — the registry of keyboard shortcuts the user can change under Settings → Keyboard shortcuts (`ShortcutsSettings.svelte`). Handlers ask `matchesAction()`, and everything that shows a shortcut uses `shortcutLabel()` or `comboKeys()`, so no key is written out anywhere else. The setting `pi-web:v1:shortcuts` holds JSON with only the changed ones (`{"open-palette":"mod+j"}`). `settings-store.js` puts it into `shortcut-overrides.svelte.js` whenever it is read or written, so open pages follow at once. Before the server has answered, `main.js` applies what this browser stored last. Because one value holds all shortcuts, the settings page lets nobody change one until the server's value is there (`load`), and says so when it cannot be loaded. `comboProblem()` says what an action cannot have: most need ⌘ or Ctrl because they also work while typing; navigation, toggles and the Diff window take one key without it; Alt, named keys, and keys for copy, paste or undo are refused. A stored value that breaks these rules counts as not set. `actionUsing()` finds the action that already has the keys
- `web/src/shared/keyboard-nav.js` — vim-style j/k/gg/G navigation
- `web/src/components/shared/CommandPalette.svelte` — shared ⌘K session search palette, also for [moving to a machine](machines.md#moving-between-machines) by its number

## On-screen Keyboard

iOS and iPadOS lay the keyboard over the page: the layout viewport and `100vh` keep their size and only `visualViewport` shrinks and pans. `setupSessionGlobals` (`web/src/session/session-globals.js`) therefore publishes the visible part on `<html>` while a session page is open:

| Name | Meaning |
|---|---|
| `.pi-keyboard-open` | something covers the bottom of the page: the keyboard, or the bar shown for a hardware keyboard |
| `--viewport-height` | height of the visible part, with pinch zoom taken out |
| `--viewport-offset-top` | how far the visible part is panned down; 0 without a keyboard |
| `--keyboard-inset` | height covered at the bottom; 0 without a keyboard |

The rules are in the "On-screen keyboard" section at the end of `session.css` and apply at every width. The breakpoint at 900px says nothing about the keyboard: an iPad in landscape gets the desktop layout. A new `position: fixed` element that sits at the bottom or holds a text field belongs in that section. Pinch zoom never sets the class.

### Done sound and notification

A finished run is announced once per device: by the session's page with the done sound, or by
the notification of a push, which has a sound of its own. For every push the service worker
(`sw.js`) asks all open pages, and `web/src/session/done-cue.js` on the session's page
answers. It cannot use `WindowClient.url`: that stays the address the page was loaded with
while the app moves between sessions.

| The user | Notification | Page |
|---|---|---|
| Looks at the session: visible, in front, right session and machine | No | Sound |
| Has it open elsewhere, or looks at something else | Yes | Silent |
| Has several windows, one of them as in the first row | No | Sound in that one |
| Gets a scheduled run | Always | Silent |
| Has no push on this device, or none came within 5 seconds | No | Sound, and a page notification while hidden |

- Each device decides for itself; the server sends every push to all of them.
- An open btw window counts as looking at its session. It has no sound.
- No answer within 500 ms means that nobody looks: one notification too many is better than a lost one. While the user moves on, the address already differs, so the page they leave does not count.
- The app badge is set only while no page is in front.

**Many at once.** A machine has one notification, which counts: "3 responses ready on Office
PC". A scheduled run has its own and is not counted.

- It counts sessions, not runs, because a tap opens a session: two answers in one session are one thing to look at.
- A tap opens the newest and starts the count again. So does dismissing it: before counting, the service worker looks whether the notification is still there. Not every browser reports a dismissal.
- Looking at a session takes it out of the count; `done-cue.js` reports it with `pi-session-seen`. With the last one the notification goes away.
- At most one sound in 30 seconds per device, over all notifications. In between, the text changes silently. The page's own sound is left out after one of a notification, but not after another of its own: someone who chats quickly still hears each answer.
- The push service keeps a push for 4 hours (`pushTTL` in `push.go`, `TTL_SECONDS` in the website's `push.ts`) for a device that is offline or asleep. It covers a flight or a meeting, but not a night. More than 5 minutes after the end (`endedAt` in the payload), the text says when that was, in the device's own style: "Response ready · 14:05". The system itself shows only when the notification arrived. With several, it is the time of the one that came last.
- While an iPhone or iPad is offline, Apple keeps only one notification per app, usually the latest. The count can then be too low; the sessions list is right.
- The browser stops the service worker after seconds without work, so the counted sessions, the time of the last sound and the translated texts are in the cache `pi-notifications` (`web/src/shared/notification-state.js`). The service worker has no localStorage and no locale files.

| Browser | A notification with the same tag |
|---|---|
| Chrome, Edge, Android | Replaced. `renotify` decides whether it pops up again, so a silent one only changes the text |
| Firefox | Replaced, no `renotify`: a silent one may pop up again, without a sound |
| Safari, iPhone, iPad | Tag ignored: the service worker closes the old one after showing the new one, which pops up again |

Without `renotify`, looking at a session leaves the shown count as it is until the next push,
because the new text would pop up while the user is in the app.

**The switch** in Settings is one setting for all devices. A browser that has no notifications (Safari on an
iPhone or iPad outside the installed app) shows it off and disabled, whatever the setting is. Turning it on without getting
permission changes nothing. A browser that blocks notifications says so. Turning it off in a browser without permission asks
first, because it takes the notifications only from the other devices.

**Signing out** on the website (Settings → Account) first ends this browser's push subscription, for at most 3 seconds, so
that the push service has nowhere to deliver what it still keeps. A device that is signed out from another browser can still show such a push.

### Install as an app

The app is called "Pi Web", and "Pi Remote Control" on the piremotecontrol website: `serviceAppName` in `service_shell.go`,
for the manifest, the home screen (`apple-mobile-web-app-title`) and the page titles, which read that tag.

Settings → Notifications has one row for it, and nothing asks anywhere else
(`web/src/shared/install-app.svelte.js`). It is there only where the row can help: not in the installed app, and not on a
plain `http://` address, where notifications do not work either.

| Browser | The row |
|---|---|
| Chrome and Edge, once they offer it (`beforeinstallprompt`) | **Install** button, which opens the browser's own question. The browser's own bar on Android is not shown |
| iPhone, iPad | Share → Add to Home Screen, and that notifications work only from there |
| Safari on a Mac | File → Add to Dock |
| Others | None |

A Safari tab cannot tell whether the app is installed already, so there the row stays.

### Focus when a session opens

`focusOpenedSession()` in `web/src/session/open-focus.js` runs once for every session page, however it was opened:

| Main pointer | Focus goes to |
|---|---|
| Mouse or trackpad, at any window width | The message box |
| Touch (`pointer: coarse`) | `#content`, the conversation, so that no keyboard opens |
| Touch, for a session the user has just created, or with `pi-web:v1:touch-focus:enabled` on | The message box |

Code that creates an empty session and opens it uses `openNewSession()`, which marks it as new for that one opening. Forks, clones and schedule runs have content to read and are opened with `navigate()`. Moving the focus to `#content` also takes it off a search field the session was picked with.

## Static Assets

| Asset | Source | Served From |
|-------|--------|-------------|
| Vite SPA bundle | `web/dist/assets/app-*.js` | `/static/assets/app-*.js` |
| Vite lazy chunks | `web/dist/assets/*.js` | `/static/assets/*.js` |
| Theme CSS | `internal/ui/embedded/styles/theme.css` | inlined in SPA shell |
| Look of Dark, Light, Nord and Dracula | `internal/ui/embedded/styles/built-in-look.css` | inlined in SPA shell, after the others |
| Fonts of these themes | `internal/ui/embedded/styles/fonts.css`, `internal/ui/embedded/fonts/` | inlined in SPA shell; the files at `/fonts/*.woff2`, public and cached for good: a changed font needs a new name |
| Index CSS | `internal/ui/embedded/styles/index.css` | inlined in SPA shell |
| Settings CSS | `internal/ui/embedded/styles/settings.css` | inlined in SPA shell |
| Schedules CSS | `internal/ui/embedded/styles/schedules.css` | inlined in SPA shell |
| Insights CSS | `internal/ui/embedded/styles/insights.css` | inlined in SPA shell |
| Session CSS | `internal/ui/embedded/styles/session.css` | inlined in SPA shell |
| Seasonal theme CSS | `internal/ui/embedded/styles/christmas-2026.css`, `2027-new-year.css` | `/themes/<name>.css`, linked only while that theme is active |
| Menu CSS | `internal/ui/embedded/styles/menu.css` | inlined in SPA shell |
| Palette CSS | `internal/ui/embedded/styles/palette.css` | inlined in SPA shell |
| Custom themes | `~/.pi/agent/pi-web/custom-themes.css` (optional) | `/custom-themes.css` |
| User themes | `~/.pi/agent/pi-web/themes/<name>.css` | `/themes/<name>.css`, one `<link data-user-theme>` each |
| PWA manifest | `internal/ui/embedded/assets/manifest.webmanifest` | `/manifest.webmanifest` |
| Service worker | `internal/ui/embedded/assets/sw.js` | `/sw.js` |
| Icons | `internal/ui/embedded/assets/icon.svg` etc. | `/icon.svg`, `/icon-maskable.svg`, `/pi-logo.svg` |
| Icons for phones, drawn from the two by `scripts/build-icons.mjs` | `internal/ui/embedded/assets/*.png` | `/apple-touch-icon.png`; `/icon-192.png`, `/icon-512.png` and the two `/icon-maskable-*.png` in the manifest; `/badge-96.png` for Android's status bar |
| Sound assets | `internal/ui/embedded/assets/cat.webm` | `/cat.webm` |
| User sound assets | `~/.pi/agent/pi-web/assets/*.mp3` | `/sounds/*.mp3` |

## Theme System

The live SPA shell uses `fonts.css`, `theme.css`, `index.css`, `settings.css`, `schedules.css`, `insights.css`, `session.css`, `menu.css`, `palette.css`, `start-logo.css` and `built-in-look.css` from `internal/ui/embedded/styles/`. They are inlined into the shell. The standalone CSS routes are the user's own, `/custom-themes.css` and `/themes/<name>.css`, plus the two seasonal built-in themes, which are also served at `/themes/<name>.css` and linked only while active (see [design-system.md](../design/design-system.md)). Svelte components must not use scoped `<style>` blocks: all CSS lives in those inlined stylesheets. `web/src/no-scoped-styles.test.js` enforces this. Be careful with `:has()` on something that holds or is a message, followed by a selector for what is in it (`.message:has(> button:focus-visible) > button`): Chrome then restyles all of those with each word of an answer, which blocked the page in long chats. Set a class, or put `:has()` on the element that gets the style (`e2e/tests/restyle.spec.ts`). The shell still injects the server-backed theme and font variables before the app starts so first paint matches the installed PWA theme without a flash. Only fonts that the user picked are injected; the stored value `theme`, the default, leaves them to the theme, and `applyFonts()` in `web/src/shared/fonts.js` also takes an injected font back out when the user returns to it. It also sets `<html lang>` to the saved locale and embeds `<script id="pi-web-settings-boot" type="application/json">` with the `pi-web:v1:locale` and `pi-web:v1:custom-languages` values (via `ui.SetLocaleProvider` → `Server.LocaleSettings`), so the SPA can seed i18n before mount even on a fresh origin with empty localStorage.
