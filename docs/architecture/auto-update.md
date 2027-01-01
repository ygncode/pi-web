# Automatic updates

`internal/server/auto_update.go`. A pi-web updates itself at night once somebody has switched that on for this computer. **It is off by default,** and there is no way to switch it on for several computers at once.

The update is the [watched update](../sequence-flows/server-startup.md#watched-updates) that Settings and the website start: npm's signed proof, exchange in one step, back to the old version when the new one does not start, and the npm package that is installed (pi-web or pi-remote). There is no second way, and never the one without the checks.

## When

All of this has to be true. The numbers are constants at the top of the file.

| | |
|---|---|
| Time | From 02:00, the computer's own time. Nothing begins after 04:45 |
| Idle for 30 minutes | No running session, also of pi in a terminal; no open terminal, also none that outlives pi-web: a command may be running in it; no known background job; no session file that changed. All that also counts when it [goes on while pi-web restarts](running-sessions.md). What happened before pi-web started is unknown and counts as work |
| Schedules | None is due within 15 minutes: one that is missed during a restart is skipped |
| Release | The newest of the channel, newer than what runs, **out for 12 hours**, by npm's time for the release and npm's clock for now, so a wrong clock here does not matter, not deprecated there, and not in `update-refused.json` |

It looks every 10 minutes. The version that was looked at is the only one that is installed (`only` in `prepareUpdate`): if npm has another one by the time of the download, nothing happens (`ErrOtherRelease`). npm, the switch, the time without work and the schedules are looked at again right before the restart, after minutes of downloading; if one changed, or npm does not answer, the old version is put back.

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

`~/.pi/agent/pi-web/auto-update.json`, mode 0600: `on`, `changedAt`, `changedBy` (`here` or `website`), the tries of the current release, and `last`, the last update that did something or failed. A missing or damaged file means off. `uninstall.sh` removes it, under the same rules as the key of the website, so that a pi-web installed later starts with it off. An update that did not take place because it was switched off, or because the release was withdrawn, is not kept: nothing was changed.

`machine-update.json` has `automatic: true` for such an update, and the process after the restart copies its result into `last` (`keepAutoUpdateResult`).

**The notice:** `GET /api/version` has `autoUpdate` until somebody closes it, in any browser. The same failure of the same release on another night is not told again. A failure is also over once that version runs.

## `/api/auto-update`

| | |
|---|---|
| `GET` | The switch, who changed it and when, `problem` (why it does nothing here), the hours, `last`, and `unread`: whether its notice is still to be shown. `updating` while an automatic update has not come to its end: the website's page then asks again every 5 seconds, also after a request that failed, 30 times at most |
| `POST {on}` | Switches it. On is refused with 409 and `code` where there is a `problem`; off always works |
| `POST {read}` | The notice about the update with this `at` was closed |

`problem` is one of `watchedUpdateProblem` (`platform` on Windows, `no_service` when it was started by hand, `pinned`, `npm_command`, `installed_elsewhere`, …), or `dev_build`. It is asked again before every update.

**A hub cannot use it** (not in `forwardedPaths`). `pi-web-ctl server auto-update` does, for this computer.

**The website can**, through its line. The computer says `autoUpdate: 1` in `hello`, beside `update: 1`; an older website ignores that. The answer over the line has no output of npm. **The computer cannot tell who clicked on the website:** a taken-over one could switch it on. That gives it less than `/api/self-update`, which starts an update at once. It could also switch it off, or close the notice. The page here shows the last change, when it was and that it came from the website. **Disconnecting changes nothing:** a switch that the website turned on stays on until somebody turns it off here.

The website passes `autoUpdate` of `hello` on in `GET /api/machines`; without it, or with another number than 1, its page shows no switch. It records for the account that a change was asked for before it passes it on. The answer can come from a computer that somebody has taken over: `checkedAutoUpdate` in `auto-update.js` keeps only what has the right form, and the website never shows its `error`. Its page asks the computer it shows for `unread` once, and again when that computer comes back (`ServiceAutoUpdateNotice.svelte`); the other computers tell in Settings → Machines.
