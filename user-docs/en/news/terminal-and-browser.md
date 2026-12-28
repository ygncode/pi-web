---
title: One session, in the terminal and the browser
date: 2026-12-23
summary: Keep a session open in both places. The terminal now shows what pi-web is doing, while it happens.
version: v0.0.1-beta.41
guide: terminal
---

pi in the terminal and pi-web use the same session files. The browser could already follow the terminal. Now it also works the other way round: when you send a message from the browser, the answer appears in the terminal while pi writes it.

The two also take turns now. Before, a message from each side at the same moment could split the conversation in two.

- **pi-web is answering, and you write in the terminal:** pi keeps your text and asks you to wait.
- **The terminal is busy, and you write in the browser:** your message waits in the queue, and is sent when the terminal has finished.

So you can start at your desk, continue on your phone, and find everything in the terminal when you come back.
