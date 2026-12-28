---
title: Run pi on a schedule
date: 2026-06-16
summary: Give pi a prompt and a time, and it starts a new session every hour, day or week.
version: v0.0.1-beta.32
guide: schedules
---

Some work comes back every day: a summary in the morning, a look at outdated packages on Monday. You can now write the prompt once and choose when pi gets it.

![Three schedules with their times and the next run](../../assets/media/schedules-dark.webp)

Every run is a new session. You can open it, read what pi did, and continue it like any other. With notifications turned on, you get one when a run has finished.

Choose hourly, daily, weekdays or weekly, or write a cron expression. **Run now** starts one at once, which is a good way to try the prompt.

pi-web has to be running at the chosen time. Runs that it missed while it was off are skipped.
