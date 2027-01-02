# Updating and restarting pi-web

```bash
pi-web-ctl server check-update --machine all     # versions, updates, running sessions and open terminals
pi-web-ctl server update --machine NAME --yes    # one machine; `this` is this computer
pi-web-ctl server update --machine all --yes     # the others first, this one last; stops at a failure
pi-web-ctl server update-status                  # how the last update went, or how far it is
pi-web-ctl server auto-update [on|off] [--machine NAME]   # whether pi-web updates itself at night
```

- Updating restarts pi-web on that machine, stops its running sessions and ends its open browser terminals (`openTerminals`; left out when the pi-web there does not report them). Programs that pi started in the background may end too: `backgroundJobs` is the number of those that are to wake pi, left out when none is known, and there can be others. Check first, tell the user which machines, sessions and how many terminals are affected and pass on every `note`, then ask.
- With sessions running or terminals open it refuses and lists their ids. After the user agreed to stop them, add `--stop-sessions ID,ID` and `--end-terminals ID,ID` with exactly the ids they agreed to. Never add an id that turned up later without asking again.
- It waits until each machine is back and reports the new version, which takes minutes. Run it with a timeout of at least 10 minutes. Report every machine's `result` and `note`, and what is in `skipped`.
- Updating this computer can end your own session, if pi-web runs it. Tell the user before, and that Settings → Machines or `server update-status` shows the results.
- `server auto-update` is on unless the user switched it off (`byDefault`: nobody chose). pi-web then restarts by itself between 02:00 and 05:00 of the computer's time, once nothing has run for 30 minutes, and never before its page has told the user (`tell`: not closed yet). Switch it on or off only when the user asked for exactly that. Somebody who switched it off stays off. Each machine has its own. `problem` is why it does nothing here (`no_service`: started by hand, `platform`: Windows, `pinned`: pi's settings name a version), `last` how the last automatic update went.
- `server restart --machine NAME` refuses when no service would start pi-web there again, and names the sessions and terminals that it ends, as an update does. Tell the user and pass their ids only after he agreed. It looks once: a session that starts right after that is stopped too. An older pi-web there may not report its terminals, and then nothing names them: say that open ones end as well.
- A computer of the website (`--machine NAME`) is updated alone, as with the button on the website, not with `all`. Its terminals are named by a hash: pass those with `--end-terminals`.
- `server update --yes` without `--machine` only installs the update on this computer; it needs `server restart --yes` afterwards.
