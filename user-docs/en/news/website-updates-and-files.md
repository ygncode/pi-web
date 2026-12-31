---
title: Update pi-web and change files from the website
date: 2026-12-31
summary: On app.piremotecontrol.com you can now update pi-web on your connected computers, and change files in the folder of a session.
version: v0.0.1-beta.59
guide: remote-access
---

[app.piremotecontrol.com](https://app.piremotecontrol.com) lets you use pi-web on your computers without Tailscale. Two things are new there. You need an account, and at the moment you get one only by invitation.

**Update pi-web.** **Settings → Machines** has an **Update** button for each connected computer that can get a newer version. If pi is still working there, you can let the update wait until it has finished. The computer gets the release itself and checks who built it. This needs beta.58 or newer on that computer.

An update restarts pi-web. Programs that pi started in the background, such as a dev server, can end with it. We have not tried the button on a Mac yet.

**Change files.** In the **Files** tab of a session you can edit text files, create and rename files and folders, and delete a file or an empty folder. This happens on your computer, and deleting is permanent. It needs beta.59 or newer there.

Whoever can use your account can do all of this too, so protect it well. The guide says how to turn off changes in the Files tab, and how to disconnect a computer.
