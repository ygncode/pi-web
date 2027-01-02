# Swarms

A session that you start with `session new` belongs to yours: the user sees it below your session in the sidebar. Together they are a swarm.

```bash
pi-web-ctl swarm status [SESSION]        # every session of the swarm, its state, and how many it may have
pi-web-ctl swarm add --name NAME --message TEXT   # session new, but fails when it cannot go below your session
pi-web-ctl swarm pause|stop [SESSION]     # only when the user asked for it; `stop` also cuts commands off
pi-web-ctl swarm reports [on|off] [--session SESSION]   # reports in that swarm, on by default
```

- A swarm has at most 20 sessions, its lead included, and two levels below the lead. Archived sessions do not count.
- When a session that you started ends its run, pi-web sends you its last answer as a message, also when the run failed or was stopped. So do not ask it to report and do not wait in a loop: end your turn. Each report makes you run once. After 30 such runs since the user last wrote in the swarm, reports wait for him: do not work around that. Turn reports off for a swarm only when the user asked for it; then read the sessions yourself. Not reported: a run whose reply you got with `session send --wait`, one in which that session wrote to you itself within its last two minutes, and one that the user started. If you were started by a session yourself: put everything it needs into your last answer, and do not send it as well. What it asks with the question tool goes to the user.
- Do not answer a report only to say thanks: that starts another run there.
- With the first session that you start, the answer has `swarmRules`: follow them from then on. The user can change that text in Settings → Swarm.
- A paused swarm: nothing starts in it, and messages to its sessions wait (`held`). Only the user can resume it, on a page. Do not work around it: no new sessions, no work of theirs in yours.
- `held` in the answer says what the message waits for: room on the computer where the session is, or the user who paused the swarm. The session is there, and the message goes out by itself then. Do not start it again, and do not start others instead of it. `swarm status` shows it as `held`, with the reason in `noRoom`.
- `refused:` is final. Do not try again and do not start the session another way: do the work yourself, archive sessions that are done if the user agreed to that, or tell the user.
- A fork or a clone that you make counts too. What the user starts on a page does not.
- A session that you start on another machine through this pi-web (`--machine`, listed by `machine list`) belongs to your swarm, counts, and reports the same way; when that machine is off, once it is back. Its questions reach the user here. A pause stops it too, unless the pi-web there is too old for that; its first message waits while that machine has no room (`held`), and what it starts itself is in no swarm of yours.
- In no swarm: what a pi in a terminal starts, and sessions on a computer that you reach through the piremotecontrol website.
