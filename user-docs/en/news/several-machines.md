---
title: All your machines in one pi-web
date: 2026-12-26
summary: Connect your desktop, laptop and home server, and use the pi sessions of all of them from one page.
version: v0.0.1-beta.44
guide: machines
featured: true
---

If you use pi on more than one computer, you no longer have to open a pi-web page for each. Open one, add the others, and all their projects and sessions are in one sidebar.

![One sidebar with the projects of two machines, and the menu to choose a machine](../../assets/media/machines-dark.webp)

Each session still runs on its own machine, with the files, tools and model login that are there. Nothing is copied. You can search all sessions at once, or look at one machine only.

The machines talk to each other over Tailscale. Add only machines you own: whoever can use the first pi-web can run commands on all of them.

Since beta.46, you can also update pi-web on every machine from one place.

This version also removed something: a session can no longer be shared as a web page through a GitHub Gist.
