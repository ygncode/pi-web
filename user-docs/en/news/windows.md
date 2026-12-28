---
title: pi-web on Windows
date: 2026-08-13
summary: pi-web now installs on Windows with one command and starts when you log in.
version: v0.0.1-beta.35
guide: install
---

pi-web has an installer for Windows now. It is the same command as on macOS and Linux:

```bash
pi install npm:@ygncode/pi-web@beta
```

It sets up pi-web to start when you log in, without a window and without administrator rights. There are programs for Intel and AMD, and now also for ARM.

pi itself needs a bash shell on Windows. The one in [Git for Windows](https://git-scm.com/download/win) is enough.

One thing is different from macOS and Linux: if pi-web crashes, Windows does not start it again by itself.
