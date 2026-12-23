# Keyboard Shortcuts

## Session page (`/session?id=...`)

Opening pi-web (`/`) goes straight to your most recent session, so these are the shortcuts you use everywhere.

### Page scrolling (vim-style)

These work when focus is **not** in an input, textarea, or contenteditable element.

| Shortcut | Action |
|----------|--------|
| `j` | Scroll down 300px |
| `k` | Scroll up 300px |
| `g g` | Scroll to top of page |
| `G` (Shift+G) | Scroll to bottom of page |
| `I` (Shift+I) | Focus the chat composer textarea |
| `Escape` | Blur the active input so j/k navigation works |

### Sidebar & navigation

| Shortcut | Context | Action |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Page-level | Toggle sidebar visibility |
| `⌘K` / `Ctrl+K` | Page-level | Open session list palette |
| `⌘T` / `Ctrl+T` | Page-level | New session |
| `⌘/` / `Ctrl+/` | Page-level | Show the keyboard shortcuts modal |
| `⌘,` / `Ctrl+,` | Page-level | Open settings |
| `⌘⇧L` / `Ctrl+Shift+L` | Page-level | Toggle system theme (light/dark) |
| `⌘⇧N` / `Ctrl+Shift+N` | Page-level | Toggle scratchpad / notes sidebar |

> `⌘K` and `⌘T` are also browser shortcuts (focus address bar / new tab). The browser may intercept them unless focus is inside a text input.

### Chat composer

| Shortcut | Context | Action |
|----------|---------|--------|
| `Enter` | Chat textarea | Submit message |
| `Shift+Enter` | Chat textarea | Insert newline |
| `Shift+Tab` | Chat textarea | Cycle to next thinking level (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Chat textarea | Open model selector popup (type to filter, Enter to select, focus returns to textarea) |

### Entry visibility toggles

| Shortcut | Context | Action |
|----------|---------|--------|
| `t` | When focus is **not** in an input/textarea | Toggle thinking visibility |
| `o` | When focus is **not** in an input/textarea | Toggle tools visibility |
| `p` | When focus is **not** in an input/textarea | Toggle tool outputs |

### Palettes, menus & sheets

| Shortcut | Context | Action |
|----------|---------|--------|
| `Escape` | Page-level | Close any open palette, menu, or sheet |
| `⌘K` / `Ctrl+K` | Page-level | Open session list palette |
| `ArrowUp` / `ArrowDown` | Session list palette | Navigate session results |
| `Enter` | Session list palette | Open the selected (or first) session |
| `ArrowUp` / `ArrowDown` | Model selector popup | Navigate model list |
| `Enter` | Model selector popup | Select highlighted model |
| `ArrowUp` / `ArrowDown` | Fork modal | Navigate messages |
| `Enter` | Fork modal | Fork from highlighted message |
| `Tab` | Full-screen sheet | Cycle focus within the sheet |
| `Escape` | Full-screen sheet | Close the sheet |
