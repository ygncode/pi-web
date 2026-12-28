---
title: Hello, pi-web
date: 2026-05-23
summary: The first version of pi-web puts your pi sessions in the browser, on your computer and on your phone.
version: v0.0.1-beta
guide: README
---

pi is a coding agent for the terminal. pi-web is a small server that runs beside it and shows the same sessions in a browser.

With the first beta you could already:

- read a session while pi is still working on it
- continue a session, or start a new one, with text and images
- switch the model and the thinking level of a session
- let several sessions work at the same time

Your computer does the work, so you can be somewhere else. Connect your phone over Tailscale, and set a token, so that only you can open the page.

![A pi session in the browser of a phone](../../assets/media/phone-dark.webp)

This version had no installer. Later the same day, pi-web became a pi package, so that `pi install` could set it up. Why pi-web exists at all is [a story of its own](../why.md).
