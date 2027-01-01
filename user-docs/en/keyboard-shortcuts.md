# Keyboard shortcuts

`⌘/` or `Ctrl+/` shows the most important shortcuts in pi-web itself. In a session on a wide screen, they are also in the session menu (**⋯**) under **Keyboard shortcuts**. This page has all of them, with the keys they have at first.

## Change a shortcut

1. Open **Settings → Keyboard shortcuts**.
2. Choose a shortcut and press the new keys on a keyboard. `Escape` cancels.

The new keys work at once, in every browser that uses this pi-web. The button beside a changed shortcut brings its first keys back. **Reset all shortcuts** does that for all of them.

- Most shortcuts need `Ctrl` or `⌘`, because they also work while you type. Scrolling, showing and hiding, editing the scratchpad, and the Diff window take a single key.
- If the keys are already in use, pi-web names the action that has them. To swap two shortcuts, give one of them other keys first.
- You cannot use `Alt`, arrow or function keys, or keys such as those for copy, paste, undo, save, find, reload and zoom.
- `g g`, `Enter`, `Escape` and the keys for [queued messages](#queued-messages) cannot be changed.
- Some browsers keep keys such as `Ctrl+T` for themselves. If a shortcut does nothing, choose other keys.

## Page scrolling (vim-style)

These work when focus is **not** in an input, textarea, or contenteditable element.

| Shortcut | Action |
|----------|--------|
| `j` | Scroll down 300px |
| `k` | Scroll up 300px |
| `g g` | Scroll to top of page |
| `G` (Shift+G) | Scroll to bottom of page |
| `I` (Shift+I) | Focus the chat composer textarea |
| `Escape` | Blur the active input so j/k navigation works |

## Sidebar & navigation

| Shortcut | Context | Action |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Page-level | Toggle sidebar visibility |
| `⌘K` / `Ctrl+K` | Page-level | Open session list palette |
| `⌘T` / `Ctrl+T` | Page-level | New session |
| `⌘P` / `Ctrl+P` | Page-level | Open or close the manage projects dialog |
| `⌘/` / `Ctrl+/` | Page-level | Show the keyboard shortcuts modal |
| `⌘,` / `Ctrl+,` | Page-level | Open settings |
| `⌘⇧L` / `Ctrl+Shift+L` | Page-level | Cycle to the next theme (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → your own themes) |
| `⌘⇧N` / `Ctrl+Shift+N` | Page-level | Toggle the right sidebar (files, scratchpad, annotations, artifacts) |
| `` Ctrl+` `` | Page-level | Show or hide the [terminal](browser-terminal.md). It is `Ctrl` on macOS too |

> Some browsers keep `⌘T` and `⌘K` for themselves.

## Chat composer

| Shortcut | Context | Action |
|----------|---------|--------|
| `Enter` | Chat textarea | Submit message (queues it if pi is still working). On a phone or tablet it starts a new line |
| `Ctrl+Enter` / `⌘Enter` | Chat textarea | Steer the current response with this message |
| `Shift+Enter` | Chat textarea | Insert newline |
| `Shift+Tab` | Chat textarea | Cycle to next thinking level (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Chat textarea | Open model selector popup (type to filter, Enter to select, focus returns to textarea) |
| `Ctrl+L` | Chat textarea | Open the context popover with **Compact context** selected. `Enter` compacts, `Escape` goes back to the textarea |

> `Ctrl+L` is `Ctrl` on macOS too; `⌘L` stays the browser's address bar.

## Slash commands, @mentions and shell commands

| Shortcut | Context | Action |
|----------|---------|--------|
| `/` | Start of the message | Open the prompt template / skill palette. `/compact` compacts the context; text after it tells pi what the summary should keep. `/reload` starts pi again for this session |
| `@` | Anywhere in the message | Open file and folder autocomplete |
| `!` / `!!` | Start of the message | [Run a shell command](chat.md#run-a-command-yourself). With `!!`, pi does not see the output |
| `ArrowUp` / `ArrowDown` | Popup open | Navigate the list |
| `Enter` / `Tab` | Popup open | Insert the highlighted item |
| `Escape` | Popup open | Close the popup |

## Queued messages

These work while the queue panel is showing and the chat textarea is empty (or focus is outside any input).

| Shortcut | Action |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Move between queued messages |
| `Enter` | Send the highlighted queued message now |
| `E` | Edit the highlighted queued message |
| `Backspace` / `Delete` | Remove the highlighted message |
| `Escape` | Leave the queue and return to the textarea |

## Entry visibility toggles

These work when focus is **not** in an input or text field. `t`, `o` and `p` work only while the [activity view](follow-work.md) is off.

| Shortcut | Action |
|----------|--------|
| `a` | Turn the activity view on or off |
| `t` | Toggle thinking visibility |
| `o` | Toggle tools visibility |
| `p` | Toggle tool outputs |

## Scratchpad

These work while the focus is in the [scratchpad](follow-work.md#write-things-down), for example after you clicked in it.

| Shortcut | Action |
|----------|--------|
| `i` | In the preview: edit the text, with the cursor where it was |
| `Escape` | While you edit: show the preview. If the scratchpad is empty, only leave the text field |

## Diff window

These work in the [Diff](review-changes.md) while you are not typing.

| Shortcut | Action |
|----------|--------|
| `n` / `p` | Next or previous change |
| `j` / `k` | Next or previous file |
| `s` | Mark the file as seen, or as not seen |

## Palettes, menus & sheets

| Shortcut | Context | Action |
|----------|---------|--------|
| `Escape` | Page-level | Close any open palette, menu, or sheet; clear the outline search |
| `⌘K` / `Ctrl+K` | Page-level | Open session list palette |
| `ArrowUp` / `ArrowDown` | Session list palette | Navigate session results |
| `Enter` | Session list palette | Open the selected (or first) session |
| `⌘1` to `⌘9` / `Ctrl+1` to `Ctrl+9` | Session list palette | Switch to the [machine](machines.md) with that number. Hold `⌘` or `Ctrl` to see the numbers |
| `⌘⇧K` / `Ctrl+Shift+K` | Session list palette | Add a machine, once you have added the first one in Settings |
| `ArrowUp` / `ArrowDown` | Model selector popup | Navigate model list |
| `Enter` | Model selector popup | Select highlighted model |
| `ArrowUp` / `ArrowDown` | Fork modal | Navigate messages |
| `Enter` | Fork modal | Fork from highlighted message |
| `Tab` | Full-screen sheet | Cycle focus within the sheet |
| `Escape` | Full-screen sheet | Close the sheet |
