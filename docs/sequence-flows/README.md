# Sequence Flows

This directory documents the key runtime sequences in pi-web.

| Document | Description |
|----------|-------------|
| [server-startup.md](./server-startup.md) | From `main()` to listening on the network |
| [session-viewing.md](./session-viewing.md) | Loading and rendering a session page |
| [chat.md](./chat.md) | Sending a chat message via the web UI |
| [compaction.md](./compaction.md) | Compacting a session's context: the popover button, `/compact`, and what keeps the session usable |
| [user-commands.md](./user-commands.md) | Running a shell command with `!` or `!!` in the composer |
| [live-reload.md](./live-reload.md) | How file changes propagate to the browser |
| [web-to-terminal.md](./web-to-terminal.md) | Showing pi-web runs live in a terminal `pi` on the same session, and keeping one writer at a time |
| [activity.md](./activity.md) | The default view: runs of thoughts and tool calls as one line each, with their steps in a panel |
| [chat-files.md](./chat-files.md) | Pictures, video, web pages and documents in the chat, and how an HTML page runs with its files |
| [artifacts.md](./artifacts.md) | Detecting (path-keyed/edit-aware), rendering, and sandbox-previewing artifacts |
| [previews.md](./previews.md) | Showing an app that runs on this computer in the browser, and what keeps it away from pi-web |
| [annotations.md](./annotations.md) | Anchoring, persisting, syncing, and sending review notes |
| [mention-autocomplete.md](./mention-autocomplete.md) | `@`-triggered file/folder path autocomplete in the chat composer |
| [btw.md](./btw.md) | Throwaway "btw" floating scratch-chats attached to a session page |
| [schedules.md](./schedules.md) | Cron/preset schedules that auto-create pi sessions and push on completion |
| [skills.md](./skills.md) | pi skills (`pi-web-ctl`) that call the local HTTP API from a session |
