# Automatic updates

`internal/server/auto_update.go`. A pi-web updates itself at night. **It is on by default,** and each computer can be switched off by itself. Where it [cannot work](#apiauto-update) nothing happens, as if it were off.

## On by default, and told first

| `auto-update.json` | Means |
|---|---|
| No file | Nobody chose: **on**, but no update begins before the owner was told |
| `byDefault: true` | The same, with `toldBy` and `toldAt` once he was told |
| `on: true` | He switched it on. Nothing has to be told |
| `on: false` without `byDefault` | He switched it off. It stays off, also across updates |
| Damaged, unreadable, or a link to nothing | Off |

**beta.63 was off by default.** It wrote the file only after a choice, also when somebody pressed "off" while it was off. So a computer that ran it without a choice has no file. The other way round, beta.63 reads `byDefault` as off and keeps it off; going back never switches it on.

**Told** means that the notice (`AutoUpdateDefaultNotice.svelte`) was really on a screen: the page says so (`POST {told: "shown"}`) only once the title and the "Switch off" button are on top at their place (`elementFromPoint`) in a tab that is in front. So not from a tab behind, scrolled away, under a window of the page, or while another notice has its place. Whether somebody read it, nobody can know. The notice names the hours and the restart, and comes back until it is closed, or until an automatic update that began after `toldAt` has a result: [the notice about that](#what-is-kept) takes its place for good. An older result does not: `uninstall.sh` leaves `machine-update.json`, from which the next pi-web takes it again, and its owner has to be told anew.

**The first update comes at least 24 hours later** (`autoUpdateToldBefore`), **by npm's clock:** npm is asked once when the notice was shown, else in the next night, and its time then is `toldAt`. A wrong clock here, also one that is put right meanwhile, does not shorten them.

`toldBy` is who said first that it was shown, `here` or `website`. Settings shows it with the time, because a taken-over website could say it without anybody having seen anything.

**A computer that nobody opens is never told, and so never updates itself,** until somebody opens its pi-web, or its page on the website, or runs `pi-web-ctl server auto-update on`. That is also so for a headless one that is used only from another pi-web, and for one whose website is too old to have the notice.

The update is the [watched update](../sequence-flows/server-startup.md#watched-updates) that Settings and the website start: npm's signed proof, exchange in one step, back to the old version when the new one does not start, and the npm package that is installed (pi-web or pi-remote). There is no second way, and never the one without the checks.

## When

All of this has to be true. The numbers are constants at the top of the file.

| | |
|---|---|
| Time | From 02:00, the computer's own time. Nothing begins after 04:45 |
| Idle for 30 minutes | No running session, also of pi in a terminal; no open terminal, also none that outlives pi-web: a command may be running in it; no known background job; no session file that changed. All that also counts when it [goes on while pi-web restarts](running-sessions.md). What happened before pi-web started is unknown and counts as work |
| Schedules | None is due within 15 minutes: one that is missed during a restart is skipped |
| Release | The newest of the channel, newer than what runs, **out for 12 hours**, by npm's time for the release and npm's clock for now, so a wrong clock here does not matter, not deprecated there, and not in `update-refused.json` |

It looks every 10 minutes. The version that was looked at is the only one that is installed (`only` in `prepareUpdate`): if npm has another one by the time of the download, nothing happens (`ErrOtherRelease`). npm, the switch and the notice, the time without work and the schedules are looked at again right before the restart, after minutes of downloading; if one changed, or npm does not answer, the old version is put back.

The hours of the night and the 30 minutes are by the clock of this computer.

A computer that is off or asleep during these hours is not updated, and neither is one that is never idle for 30 minutes, for example with a schedule every ten minutes.

## A bad release

- **Stopping it for everybody:** see [releasing.md](../dev/releasing.md#stop-a-bad-release).
- **It does not start:** the computer goes back and never tries this release again by itself.
- **It cannot be installed** (network, disk, signature check): once a night, on 3 nights at most.
- **It does not come to it** (something begins to run during each download, npm does not answer, or npm on this computer offers another release than the registry, as with a mirror or a minimum age in `.npmrc`): 3 tries a night, on 3 nights at most. Then it is told, and the next release begins anew.
- Every try is written down before it begins and never taken back, so a pi-web that ends halfway does not try without an end either.
- **Not covered:** a release that starts but has a fault nobody notices in 12 hours. No computer reports faults.

## The packages that pi-web needs

`qrcode` and what it brings (some 30 packages) have npm's checksum but no proof of ours, and npm takes the newest that fit. Nobody clicks before they are installed at night, so an automatic update takes only what was on npm 12 hours before (`--before` in `prepareUpdate`), as for pi-web itself. Their install scripts never run; the extension loads `qrcode` when it shows a code. The Update button has no such limit.

## What is kept

`~/.pi/agent/pi-web/auto-update.json`, mode 0600: [the choice](#on-by-default-and-told-first) with `changedAt` and `changedBy` (`here` or `website`), the tries of the current release, and `last`, the last update that did something or failed. `uninstall.sh` removes it under the same rules as the key of the website, so that the owner of a pi-web installed later is told again. **A file that says off stays:** it is still his choice. So does a damaged one, unless `"on": true` or `"byDefault": true` can still be found in it; then the owner is told first, as on a new computer. The uninstaller of beta.63 removed that too; the notice then comes first, as on a new computer. An update that did not take place because it was switched off, or because the release was withdrawn, is not kept: nothing was changed.

`machine-update.json` has `automatic: true` for such an update, and the process after the restart copies its result into `last` (`keepAutoUpdateResult`).

**The notice:** `GET /api/version` has `autoUpdate` until somebody closes it, in any browser. The same failure of the same release on another night is not told again. A failure is also over once that version runs.

The file is locked only within one process. Two pi-webs on the same agent folder, such as a development server beside the installed one, can overwrite each other when both write at the same moment; an "off" can be lost then.

## `/api/auto-update`

| | |
|---|---|
| `GET` | The switch, who changed it and when, `problem` (why it does nothing here), the hours, `last`, and `unread`: whether its notice is still to be shown. `byDefault`: on without a choice. `tell`: the notice about that is still to be shown. `updating` while an automatic update has not come to its end: the website's page then asks again every 5 seconds, also after a request that failed, 30 times at most |
| `POST {on}` | Switches it. On is refused with 409 and `code` where there is a `problem`; off always works |
| `POST {read}` | The notice about the update with this `at` was closed |
| `POST {told}` | `shown` or `closed`: the notice about the default. Does nothing once somebody has chosen |

`problem` is one of `watchedUpdateProblem` (`platform` on Windows, `no_service` when it was started by hand, `pinned`, `npm_command`, `installed_elsewhere`, …), or `dev_build`. It is asked again before every update.

**A hub can read and switch it** (`hubOnlyPaths` in `internal/machines/proxy.go`), but cannot say that the notice was read or shown: the first update waits for a page of this pi-web. Versions up to beta.65 do not refuse that from a hub. The page here says that a change came from another computer's pi-web.

**The website can**, through its line. The computer says `autoUpdate: 1` in `hello`, beside `update: 1`; an older website ignores that. The answer over the line has no output of npm. **The computer cannot tell who clicked on the website:** a taken-over one could switch it on. That gives it less than `/api/self-update`, which starts an update at once. It could also switch it off, or close a notice, or say that one was shown. The page here shows the last change, when it was and that it came from the website. **Disconnecting changes nothing:** a switch that the website turned on stays on until somebody turns it off here.

The website passes `autoUpdate` of `hello` on in `GET /api/machines`; without it, or with another number than 1, its page shows no switch. It records for the account that a change was asked for before it passes it on. The answer can come from a computer that somebody has taken over: `checkedAutoUpdate` in `auto-update.js` keeps only what has the right form, and the website never shows its `error`. Its page asks the computer it shows for `unread` once, and again when that computer comes back (`ServiceAutoUpdateNotice.svelte`); the other computers tell in Settings → Machines.
