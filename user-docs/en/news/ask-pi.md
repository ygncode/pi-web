---
title: Ask pi to run pi-web for you
date: 2026-12-24
summary: Say "start a session in my blog project" or "make me a darker theme", and pi does it in pi-web.
version: v0.0.1-beta.42
guide: pi-web-ctl
---

pi can now do nearly everything in pi-web that you can do in the browser. Say it in your own words, in any session:

- "Start a session in ~/blog and ask it to draft this week's post."
- "Add a schedule at 2 am Singapore time that checks the backup."
- "Make me a theme that looks like Solarized Dark, and switch to it."

The last one is also new. You can have as many themes of your own as you like, made by pi or written by you under **Settings → Appearance**. [Make your own theme](../customize.md#make-your-own-theme)

Behind this is a command, `pi-web-ctl`, which works in your own scripts too. It does not delete a session, or restart pi-web, without an extra `--yes`.
