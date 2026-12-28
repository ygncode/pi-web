---
title: Queue the next message, or steer this one
date: 2026-06-22
summary: You no longer have to wait for pi. Line up what comes next, or change course while it works.
version: v0.0.1-beta.34
guide: chat
---

pi is busy, and you already know what it should do next. There are now two ways to say so:

- **Queue** the message, and pi gets it when the current run ends.
- **Steer**, and pi gets it during the run and takes it into account.

![Two messages wait in the queue above the message box](../../assets/media/queue-dark.webp)

The queue is kept by pi-web, not by the browser. Line up three messages, close the page, and pi still works through them. **Pause** holds them back.

Since beta.42, `Enter` queues a message while pi works, and `Ctrl+Enter` steers.
