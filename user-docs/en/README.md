# Get started with pi-web

<div align="center">

**English** · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web is a web interface for [pi](https://pi.dev), the open-source coding agent. It runs on your computer, next to pi, and shows your pi sessions in the browser. You can read them, continue them and start new ones, from that computer or from your phone.

[![A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## Install

You need [pi](https://pi.dev) first. Then run this in a terminal:

```bash
pi install npm:@ygncode/pi-web@beta
```

This downloads pi-web, starts it, and starts it again each time you log in. **With npm 12,** start pi and type `/pi-web install` once. Check with `npm -v`. [Why](install.md#with-npm-12) It works on macOS, Linux and Windows. [Other ways to install](install.md)

## Open it

- **On the same computer:** go to `http://127.0.0.1:31415`, or type `/web` in pi to open the session you are in. If pi-web asks for a token, `/pi-web token` in pi shows it.
- **On your phone:** connect both devices to [Tailscale](https://tailscale.com), type `/remote` in pi and scan the code. [Use pi on your phone](phone.md)

No session yet? pi-web asks for a project folder and starts your first one there. Sessions you started in the terminal are listed already.

## What you can do with pi-web

| You want to… | Read |
|---|---|
| Work from the sofa or the train | [Use pi on your phone](phone.md) |
| Send messages, images and commands, or change course while pi works | [Chat with pi](chat.md) |
| See what pi did, step by step | [Follow the work](follow-work.md) |
| Check the code before it is committed, or have it explained | [Review changes](review-changes.md) |
| Read and edit the files of a project | [The Files tab](follow-work.md#look-through-the-files-of-a-project) |
| Look at the app pi is building | [Preview a running app](preview.md) |
| Type commands yourself | [Use a terminal](browser-terminal.md) |
| Find, fork, archive or download a session | [Manage sessions](sessions.md) |
| Run a prompt every morning | [Schedules](schedules.md) |
| Use pi on several computers from one page | [Several machines](machines.md) |
| Let one session start and check others | [One session manages others](manage-sessions.md) |
| Go back and forth between terminal and browser | [Terminal and browser](terminal.md) |
| Have an assistant for more than code | [Personal assistant](personal-assistant.md) |
| Choose models, or give pi more tools | [Models and MCP servers](models-and-mcp.md) |
| Make it look like yours | [Themes, fonts and language](customize.md) |
| Let pi control pi-web for you | [pi-web-ctl](pi-web-ctl.md) |

## Good to know

- **Some pictures in these guides are from an earlier version.** They still show **Schedules** at the top of the page. It is in the session menu (**⋯**) now, and there is a new button for the [terminal](browser-terminal.md).
- **pi-web is in beta.** Things change, and sometimes break. If something does not work, start with [Troubleshooting](troubleshooting.md).
- **It is a community project.** It is not made by the makers of pi.
- **Whoever can open your pi-web can run commands on your computer,** because pi can. Read [Security](security.md) before you share an address.
- **A cat may cover the page.** It asks you to take a break after 25 minutes, and to sleep at 23:00. You can change the times or turn it off under **Settings → Cat Gatekeeper**.

## Support the project

pi-web is free and open source. You can help with a [star on GitHub](https://github.com/ygncode/pi-web), a [sponsorship](https://github.com/sponsors/setkyar) or a [coffee](https://buymeacoffee.com/setkyar). Questions are welcome in the [Telegram group](https://t.me/+NJvFOTTa0wNjNTc9).
