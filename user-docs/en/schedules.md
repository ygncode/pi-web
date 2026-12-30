# Run pi on a schedule

A schedule sends a prompt to pi at set times, for example every weekday at seven. Each run is a new session that you can open, read and continue like any other.

![Three schedules with their times and the next run, and buttons to run, pause and edit each](../assets/media/schedules-dark.webp)

## Create a schedule

1. Choose **Schedules** in the session menu (**⋯**), then **New schedule**. Older pictures in these guides still show it at the top of the page.
2. Give it a name, and write the instructions for pi.
3. Choose the project folder. Without one, pi works in your home folder.
4. Choose how often it runs, and the time zone.

You can also choose a model and a thinking level for the runs.

| Frequency | Runs |
|---|---|
| Hourly, Daily, Weekdays, Weekly | At the minute or time you choose |
| Custom | By a cron expression with five fields, such as `0 9 1 * *` for 9:00 on the first of each month |
| Manual only | When you click **Run now** |

## Write instructions that stand alone

Every run starts without any memory of the last one. Say everything pi needs:

- Works: *Read calendar.md and tasks.md. Tell me what matters today, in five lines.*
- Does not work: *Do the same as yesterday.*

To keep something from run to run, ask pi to write it to a file, and to read that file at the start.

## See what happened

**Runs** on a schedule lists its runs, with a link to each session. If a run could not start, the reason is there too. With [notifications](phone.md#get-a-message-when-pi-is-done) turned on, you get one when a scheduled run has finished, also while you use pi-web.

## Good to know

- **pi-web has to be running at that time.** If the computer is off or pi-web is stopped, the run is skipped. If the computer only sleeps, the run starts late, when it wakes up.
- A scheduled run can do whatever pi can do in that folder, and nobody is watching. Give it tasks that are safe to repeat.
- A scheduled run can hand work to other sessions. [One session manages others](manage-sessions.md)
- With several machines, a schedule belongs to the machine you create it on and runs there. The Schedules page shows those of all machines.

## Ask pi to do it

In any session, you can say:

> Add a schedule at 2 am Singapore time that checks the backup.

pi creates it with [pi-web-ctl](pi-web-ctl.md).
