# Welcome to pi-web 🖥️

<div align="center">

**English** · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Thinking about trying pi-web? Go for it — you'll fall in love.**

pi-web is a beautiful web UI and PWA for [pi](https://pi.dev) — the open-source AI coding agent. It lets you browse, read, and continue your pi sessions from any browser, on any device, with thoughtful features at every turn.

**pi-web is built for two kinds of people:**

- 🧑‍💻 **For developers** — who live in the terminal but want to continue sessions from mobile, hand off to a remote server, or monitor long-running tasks from anywhere.
- ✨ **For non-developers** — who just want a beautiful AI app that works. Open it, type, vibe. No terminal, no SSH, no confusion. Like the most user-friendly AI tools, but with model choice and open-source freedom.

---

## Why pi-web?

You're already deep in the flow with pi in your terminal. pi-web keeps that momentum going when you step away from your desk:

- **Resume from anywhere** — continue a session from your phone, tablet, or another computer. No SSH, no Termius — just open your browser.
- **Multi-session workspace** — kick off work in one session while watching another stream. Browse by project, search by name, find what you need fast.
- **Open-source foundation** — pi is fully open source and provider-agnostic. You're not locked into a single model or vendor. pi-web is open source too.
- **Safe remote access** — built-in token auth so you can expose it on your LAN or Tailscale without worry.
- **Keep your sessions** — download any session as JSONL.

> Curious about the backstory? [Read why we built it →](why.md)

---

## pi-web as your personal AI workspace 🏠

pi-web is a PWA (Progressive Web App), so you can **install it like a native app** on your desktop, laptop, phone, or tablet — no app store needed. On desktop it opens in its own window with no browser chrome, so it looks and feels like a real desktop application.

Think of it as **your own Claude Cowork** — a personal AI workspace that lives on your machine — except it's open source and model-agnostic:

- **You own the stack.** Pick any model, switch whenever you like. Run a local one and your data never leaves your machine.
- **Non-technical people can use it.** Set up pi-web on their machine, show them how to use it once, and they're good to go. Your parents, your partner, your non-tech friends — no terminal, no SSH, just a familiar chat interface.
- **One setup, many users.** Install it on your desktop and share your screen, or expose it on your home network and let family members open it on their own devices.

Want more than coding? Turn it into a dedicated [personal assistant](personal-assistant.md) that knows who you are and lives on your machine — like your own OpenClaw or Hermes.

> 💡 **Pro tip:** Install pi-web as a PWA from Chrome/Edge (click the install icon in the address bar) or Safari (Share → Add to Dock). It becomes indistinguishable from a native app.

---

## What you can do with pi-web

| | |
|---|---|
| 📱 **PWA** | Install pi-web as a Progressive Web App on desktop, phone, or tablet for a native feel. |
| 🔄 **Continue sessions** | Pick up any conversation right where you left off — text, images, model and thinking-level switching, all from the browser. |
| 🆕 **Start new sessions** | Create fresh sessions against any project path, straight from the web UI. |
| 📡 **Live streaming** | Watch pi responses stream in real time with ~ms latency. Follow mode keeps you locked on the latest. |
| 🧭 **Activity view** | Each run of thoughts and tool calls is one line in the chat, such as "Ran 4 commands, read 2 files". Click it to see the steps in a side panel, or in a sheet on a phone. Press `A` to switch it off for one session, or change the default in Settings → Session Display. |
| 🎯 **Steer & queue** | Send a follow-up while pi is still working to steer the current response, or queue messages (with images) to send when it finishes. Queued messages are kept on the server, so they still go out if you close the browser. |
| ⚡ **Slash commands & @mentions** | Type `/` to pick a prompt template or skill, or `@` to autocomplete a file or folder from the project. `/compact` compacts the context; add instructions after it to say what the summary should keep. |
| ❓ **Question cards** | When pi asks a multiple-choice question, answer it by clicking an option. |
| 🌲 **Tree view** | Navigate pi's native message tree in the Outline tab — see the full conversation structure, jump to any branch, filter it, and label the entries you want to find again. |
| 🔀 **Fork & clone** | Fork a session from any message to explore a different direction without losing your place, or clone the whole session. |
| 🔍 **Browse & search** | Browse sessions by project in the sidebar, search by name, or jump with `⌘K` — your full session history at a glance. Pick which projects show up from Manage Projects. |
| 🗄️ **Rename, archive & delete** | Rename a session, and archive or delete a session or a whole project, from the sidebar. Archived sessions stay in the Archive section until you restore them. |
| 🏷️ **Auto-titles** | Sessions name themselves. On by default with a free built-in heuristic; pick a model in Settings for smarter titles. |
| 🌿 **Git integration** | See and rename the current branch, and ask pi to commit & push, open a draft PR, or merge it — right from the session viewer. |
| 🧾 **Diff review** | Open the uncommitted working-tree diff (split or unified), leave comments on lines, and send the review to pi. |
| 📦 **Artifacts** | Files pi wrote and larger code blocks, collected in a sidebar tab to read, copy, or download. HTML, SVG, and Markdown have a preview. |
| 📝 **Scratchpad** | Jot down notes, todos, or quick thoughts alongside your sessions without switching apps. |
| 💬 **Annotations** | Highlight and comment on any part of a session or artifact, then send your notes to pi — great for code review, feedback, or bookmarking key moments. |
| 🗨️ **btw chats** | Open a floating side chat for a quick question without disturbing the session you're in. |
| 📊 **Usage & context** | See how full the context window is from the composer, and the session's token, cost, and per-model breakdown from the session menu. Click the context ring and choose **Compact context** to summarize older messages and free up room; pi also does this by itself when the context is nearly full. |
| 🗓️ **Schedules** | Run a prompt on a timer — hourly, daily, weekdays, weekly, or a cron expression — from the `/schedules` page. Each run starts a new session. |
| 🎨 **Themes & customization** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, or themes of your own: add as many as you like from Settings, by dropping a CSS file into a folder, or by asking pi to make one. Choose the interface, content, and code fonts and their sizes, and set whether thinking and tool calls show by default — make pi-web feel like *yours*. |
| 🎉 **Seasonal greetings** | A short greeting on New Year, shown once and gone in a few seconds. Turn it off in Settings → Appearance. |
| 🌐 **Multi-language** | 14 built-in languages (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Add your own custom language from Settings. |
| 🔌 **MCP servers** | Add, edit, disable, or remove your global MCP servers from Settings instead of editing `mcp.json` by hand. New sessions pick up the change; send `/reload` in one that is already running. |
| 🐱 **Wellness & pomodoro** | Too much vibe coding isn't healthy. Built-in pomodoro timer with a cat companion and sleep reminders to keep you balanced. |
| 📤 **Export** | Download a session as JSONL. Copy a link to any single message. |
| 🔔 **Notifications** | A sound and a notification when a response is ready, with a choice of chimes — stay in the loop even when pi-web is in another tab. Over HTTPS you also get push notifications. |
| 🌍 **Remote access** | Reach pi-web from any device on your tailnet over Tailscale HTTPS, protected by a token. `/remote` in pi shows a QR code to scan. |
| 🗄️ **Several machines** | Use the pi sessions on your other machines from one pi-web, all in one sidebar or one machine at a time. [Set it up →](install.md#use-your-other-machines) |
| 🖥️ **Terminal handoff** | Copy the `pi --session` command to resume a session in the terminal. A terminal pi on the same session shows pi-web's answer streaming live, and `/refresh` pulls in messages written from the browser. |
| ⬆️ **In-app updates** | Check for a new version and update & restart from the session menu (desktop), or update pi-web on [all your machines](install.md#update-pi-web-on-your-machines) at once. |
| ⌨️ **Keyboard shortcuts** | Vim-style navigation, quick actions — [full reference →](keyboard-shortcuts.md) |
| 🤖 **Personal assistant** | Turn pi-web into your own AI assistant that lives on your computer — like OpenClaw or Hermes. [Set it up →](personal-assistant.md) |
| 🗣️ **Talk to pi-web** | From a pi session, say “add a schedule at 2am Singapore time to …”, “rename this session”, “start a session in ~/blog and ask it to …”, “write this in the notes” or “switch to dark mode” — `/skill:pi-web`. |

---

## Quick navigation

| If you're looking for… | Read |
|---|---|
| How to install, configure, and use pi-web | [install.md](install.md) |
| Use pi-web as a personal assistant | [personal-assistant.md](personal-assistant.md) |
| Keyboard shortcuts reference | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Why pi-web exists | [why.md](why.md) |
| What's coming next | [roadmap.md](roadmap.md) |
| Having install trouble? Let your LLM fix it — paste the llm-debug.md link to them | [llm-debug.md](llm-debug.md) |

---

## Screenshots

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web is built with love and a lot of late nights. I pay for coding plans (Claude Code, OpenCode, etc.) out of pocket to keep this project moving forward. If pi-web has been useful to you, your support would mean the world.

**Ways to help:**

- 💰 **[Sponsor on GitHub](https://github.com/sponsors/setkyar)** — help cover the tools that make this possible
- ☕ **[Buy me a coffee](https://buymeacoffee.com/setkyar)** — every little bit helps
- ⭐ **Star the repo** — it costs nothing and helps more people discover pi-web
- 📢 **Share with friends & family** — if you know someone who'd love pi-web, send it their way

Can't sponsor? No worries at all — a star and a share go a long way. Thank you for being here. 🙏

---

Happy coding! 🚀
