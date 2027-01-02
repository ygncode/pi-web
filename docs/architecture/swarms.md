# Swarms

A session and everything it starts is a swarm. Its first session is the lead; each session is a node (`internal/swarms`). Nobody has to create one: when a program that a session's pi runs asks for a new session, that session goes below the one that asked. `pi-web-ctl session new` is such a program.

## What is stored

Two tables in pi-web's SQLite: `swarms` (the limit) and `swarm_nodes` (session, parent, level). So the tree is the same after a stop, a crash or an update. **Whether a session runs is not stored:** that is asked where it is true, see [running sessions](running-sessions.md).

- A place is reserved before the session file is written and given back when that fails. Places that a pi-web left reserved when it ended are given back at the next start.
- The limit is for new sessions. Restoring archived ones is not refused and can lead to more than 20; then no new one starts.
- An archived session stays in its swarm and takes up no place. In the list, what it started is below the nearest session above it that is not archived. A deleted one is forgotten; what it started goes to its parent.
- The level is stored, not counted, so deleting the lead gives nobody more room.

## Who asks

`callingSession` in `internal/server/swarm.go` takes the process that opened the connection, as the system reports it, and goes up to the pi above it. **Nothing in the request is believed**, so a session can add only below itself: there is no field for a parent or a swarm.

| The request comes from | The new session |
|---|---|
| A program below a pi of this pi-web | Goes below that pi's session, or is refused |
| A page of pi-web | Is in no swarm |
| Another web page | Is not created: `auth.Wrap` refuses a foreign `Origin` |
| The piremotecontrol website, a hub, a proxy | Is in no swarm here; see [Other machines](#other-machines) |
| A pi in a terminal, or a program whose pi has ended | Is in no swarm |

**When nobody can tell who asks** (the program has hung up, or the system gives no answer), no session is created and the answer is `503`: making it outside the swarm would be a way around the limits. When the connection is there but the system names no program for it, it counts as another user's and is in no swarm. That is also so for `sudo` below a pi and for a program that hides its open files.

Looking up the process takes about 0.1 s on a computer with 900 processes, so it is not done for pages, and not while no pi runs.

**The limits stop a session that starts too much. They are not a lock:** a program runs with the user's rights. Known ways around them: claim to be a page (`Origin`), a hub (`X-Pi-Web-Hub`) or a proxy (`X-Forwarded-For`), detach from its pi, start pi itself, create a schedule, whose sessions pi-web starts later and outside every swarm, open a side chat (`POST /api/btw/new`), or hide its open files from other programs, so that the system cannot say whose connection it is.

## Limits

20 sessions in a swarm, the lead included, and 2 levels below the lead. `Reserve` checks and takes the place under one lock, so that many requests at once cannot pass it. New sessions, forks and clones that a session asks for go through it (`createSession`). The answer is `409` with `reason: swarm_limit` and a sentence for the agent.

## Room on the computer

Before the first message to a session that another one started goes to pi, `waitForRoom` (`internal/server/swarm_room.go`) looks whether this computer has room:

| | Room if | 0 turns it off |
|---|---|---|
| Sessions of all swarms that answer now, leads not counted | Fewer than 4 | Yes |
| Free memory | At least 2 GB | Yes |
| Free disk where pi's folder is | At least 5 GB | Yes |
| Load of the last minute for each core | Below 1 | Yes |

The numbers are in Settings → Swarm. What the system does not tell holds nobody up.

- **No room:** the session exists, and its message waits in its chat queue, closed by a row in `swarm_waiting`. So both survive a restart. The agent gets `held`, a whole sentence with the reason and what happens next, which `pi-web-ctl` passes on as it is, the sidebar marks the session, and the chat of the lead says why, with "Start anyway".
- **Room again:** the queue drainer looks every 5 seconds and at the end of runs, and lets one in at a time, the oldest first. One that was let in counts as running for 30 seconds, until its pi does.
- **Longer than 10 minutes:** the user is told "NAME needs you", once.
- **The user** need not wait: what he writes to such a session opens it, and his message follows the one that waited. When he stops that message before it is in the queue, the session goes on waiting. Only he can use "Start anyway", by the process that asks.
- Only the first message is checked. Later ones, reports and sessions in no swarm are not, nor is a fork or a clone: it has a message of the user from the start.
- When the message that waits is deleted or taken back, the session waits no more, and its next message is checked anew.

## Pause and Stop all

`pauseSwarm` (`internal/server/swarm_pause.go`), from the menu of the lead or `pi-web-ctl swarm pause|stop`:

- **Nothing starts.** The queue drainer leaves the sessions of a paused swarm alone, so every message waits in its chat queue, also one of the user. New sessions are refused.
- **Pause is safe.** A run ends when no tool runs: at once while the model writes, else at the end of the step (`StopWhenSafe` in `internal/rpc/pause.go`). pi sends `turn_end` once the results of all tools of a step are in the session, and then asks the model; the abort hits only that answer, which pi leaves out of what the model gets later. An abort that comes when pi is just about to begin a tool stops that tool from running. Only one that began in the same millisecond can still be cut off.
- **Stop all** ends every run at once, also in the middle of a command.
- **The page** of every session of the swarm says "Pausing", with those still at work and "Stop now" for each, and then "Paused. Safe to leave."
- **Resume** is for the user only. The sessions that were at work when it was paused, and were stopped by it, get a message to go on and to check a step that was cut off. One that came to its own end gets none.
- It is on disk (`swarm_paused`, `swarm_interrupted`). The queue drainer asks the runs again every 5 seconds: for a message that was on its way, and after a restart of pi-web. Then nobody knows whether a tool runs, and the end of the next step is awaited.
- Programs that a session left in the background go on; the page says how many pi-web knows of. A schedule is no part of the swarm.
- A resume can come before a stopped run is over. The server notes whose run a pause ends (`byPause`), so the session still gets the message to go on, and its lead is not told that it was stopped.
- When the database cannot say whether a swarm is paused, messages wait.
- Nothing is reported while it is paused, and nothing told but a question. The page then says that questions wait for the resume.

## Rules

Text for the model (`internal/server/swarm_rules.go`), put before the first message of a session in a swarm: one for the lead, one for the others. The chat shows it folded above the message, as "Swarm rules". It is no lock; the limits hold without it.

- **New swarm** (menu of a project) creates a session that leads a swarm without others yet (`newSwarm`), and its first message gets the lead's rules. Asked by a session, the new one goes below that session instead, or it could lead as many swarms as it likes.
- **By itself:** a session that starts another one has had its first message, so `/api/new-session` answers with the lead's rules once (`swarmRules`), with the first session that is really there (`swarm_rules_due`).
- Settings → Swarm changes both for that computer (`/api/swarm-rules`). A swarm keeps the rules it began with (`swarm_rules`).
- Two lines stand around the rules. By them titles and copied text leave the rules out (`session-sender.js`, `sender.go`), and the chat folds them, only in the first message of the user in a session. So that nobody can hide text that way, pi-web changes these lines in every other text: messages, reports and the rules themselves (`WithoutRuleLines`).
- Only the user can change the rules, by the process that asks. Like the limits this is no lock.
- After `/skill:` the rules follow the message, because pi reads the command from its beginning. Other commands get none.

## Questions

A session asks with the question tool (`pi-ask.ts`), which ends its run. The answer is an ordinary message, `"Question" = "Answer"`, so it never starts a command. `reason` and `recommended` are optional.

- `GET /api/swarm?id=` has the open question of each idle session. `sessions.OpenQuestion` reads the last 1 MB of its file, from the end up the open branch to the last message of the user. Nothing is stored; the server remembers a file's answer until the file changes.
- Other question tools wait for their answer and have it in their result. Only a result with `awaitingChatReply` leaves the question open.
- The texts are a model's: cut, on one line, without control and direction characters, shown as plain text.
- `SwarmQuestions.svelte` shows those of every session below the open one, above its message box. It is loaded only for a session that started others, and asks once when a run below it starts or ends. It does not ask in a loop.
- Before it sends, it looks whether the question is still open. Two devices that answer in the same moment can still both send.
- Not there yet: undo, a question that goes to the parent first, and questions of a computer that is off.

## Reports

When a run in a swarm ends, `reportToParent` (`internal/server/swarm_reports.go`) puts its last answer, 4,000 characters at most, or why it failed, into the chat queue of the session that started it. So it is on disk, waits for the end of the parent's own run, and wakes a parent that is idle. It looks like any message from a session.

- **Not reported:** a question (the user is asked), a run that the user started in that session, and one whose session still has messages waiting. A message of the user into a run of the parent, or his answer to its question, leaves the run the parent's.
- **Its own report:** a run that ended well, and in which the session wrote to its parent within the last 2 minutes. That is known by the line with the sender, which is only a hint; a wrong one costs a report.
- **Stop holds.** When the user stops a session, its reports go to a table of their own (`swarm_held_reports`), also those that were in the queue, and come after the next message that he sends it. A session that stops another one holds nothing back.
- **Once.** The last entry of each run that was looked at is on disk (`swarm_reported`). So a file that was only written looks like an end, but gives no report, also after a restart.
- **A parent that waited** (`session send --wait`) takes the report out of its queue once it has the reply (`hasAnswer`). Only the parent can, by the process that asks, and only the report of a run that ended well. When the wait runs out of time, the report comes, and also when the reply is there before it: one run too many, nothing lost.
- While the parent's queue is paused, its reports wait and the user is told "NAME is done" without them. So do those of a lead that he stopped.
- Each report starts a run of the parent and so costs something.
- **30 runs.** Two sessions can wake each other for ever, and the limits of a swarm count sessions, not runs. So reports start at most 30 runs in a swarm (`swarms.MaxReportRuns`, counted on disk in `swarm_report_runs`) until the user writes in it. Then they wait, he is told "NAME needs you", and the lead's chat says why, with "Go on". Only he can let them go on: by that button or by a message to any session of the swarm. A message of a session does not count. As with the other limits, this is no lock: the known ways to look like a page or to detach from one's pi work here too.
- **The switch.** Reports can be turned off for one swarm (`swarm_options`, `POST /api/swarm?id=` with `reports`, the menu of the lead in the sidebar, `pi-web-ctl swarm reports off`). A report that is in the queue already still goes out.

## What the user is told

Sessions of a swarm are silent. `newsOfSwarm` (`internal/server/swarm_news.go`) decides at the end of each run, at the one place that sends pushes (`notifyResponseDone`):

| A run ends | Told, with the lead's page as target |
|---|---|
| Its session asked something | "NAME needs you", once per question, also while others work |
| Others still work on a response or have queued messages | Nothing, also when it was the lead's or one that failed. A shell command or a manual compaction is no work here |
| It was the last, and nothing is asked | "NAME is done" |
| The lead failed or was cut off, or another one after the lead's last run | "NAME stopped because of an error", once nothing works. Cut off: the file ends with a message, a tool call or its result. pi lets a tool end a run (`terminate`), and the file does not say so; such a run counts as cut off too |
| The lead's, and nothing works | "NAME is done" when it got a report since the swarm was last at rest, else "Response ready" |
| The user stopped it | Nothing |
| The user had written to that session himself | "Response ready", as for any session. An answer on a card does not count (`quiet`) |

- The push names the swarm, never the question. It is not shown to somebody who looks at the lead or at the session that asked.
- **The sound in the page:** a page of a session in a swarm does not decide by itself. The server sends it `swarm-news` when there is something to tell.
- After an interruption a hub can tell of a question that is answered by then, for at most 5 minutes after it was asked.
- **Hubs** get `swarm` in the run end, one of three words, and write their own text. An older hub shows "Response ready", and so does the piremotecontrol website until it knows the word.
- Who wrote to which session, and what was told, is in memory only: after a restart it can be told once too often or too little.

## In the sidebar

`/api/session-index` and its `session-index` events give each row `startedBy` and `lead`, so the tree needs no request of its own. `SessionIndex.swarmsIn(project)` builds it. The list can come from another computer, so a way up that does not end within 10 levels counts as none. The Projects tab shows a lead where its most recent session would be. Below it are the sessions that run, are open or have a result nobody has seen; the rest is behind one row, "N idle". A session in another project than its lead is in both. The Sessions tab stays a plain list by time.

## As a picture

The button in the header of a lead shows its swarm in the place of the chat (`SwarmFlow.svelte`, a script file of its own): the user with the cards that need him, the lead, and a column for each session it started. `web/src/session/swarm-tree.js` makes the tree out of `GET /api/swarm`, which has for each session its state, how its last run ended, and the step it is at.

- The lines are drawn by CSS, so nothing is measured. Below 900px it is one tree from top to bottom.
- It asks again when the session list says that something in the swarm has changed, at most every 2 seconds, on the website every 15, and not while the page is hidden.
- Sessions that are done and started nobody are in one column. A card leads to its session, and Back to the picture (`swarm-flow.svelte.js`, for the life of the page).
- The step is a model's text: one line, cut to 200 characters.
- **No card moves under a click.** The cards for the user take each answer of the picture (`known`), so both are there at once. What they took stays free after he answered, until the picture is opened anew. Only a new question moves the picture down.
- What shows a place in the chat (the outline, the search, a link to an entry) closes the picture first (`onShowEntry` of the navigator).
- An answer without `tellsEnds` is of an older pi-web, which does not say how a session ended. The picture then says so and shows no session, because a failed one would look done.

## Other machines

A session can start one on another machine through this pi-web (`pi-web-ctl --machine`, `/m/ID/api/new-session`, fork and clone). `createAway` (`internal/server/swarm_away.go`) asks who calls before the proxy passes it on. The swarm stays on the computer of the lead, in `swarm_away`; the other machine only runs the session and knows of no swarm, so it can be an older pi-web. Of its answer only the id is passed on: text from there must not read like rules of this pi-web.

- **The same limits:** 20 sessions on all machines together, 2 levels, nothing while the swarm is paused.
- **No clear answer:** once there was a connection, the request may have arrived. Then only a 4xx or an error that pi-web wrote itself is a no. Without a connection the place is free at once, so a machine that is off uses up nothing.
- **Levels:** the start says how many levels may be below the new session (`swarm_guest_levels`), so two levels below the lead is the limit across computers too. An older pi-web on either side does not say or know it: there the session can lead a swarm of its own.
- **What a session there starts itself** is in a swarm of that machine, below that session. The lead's computer finds it in the session list (`startedBy`, `startedThere`), so it is in the picture and counts in the 20, also while the machine is off (`swarm_away_below`). Its reports go to the session that started it, there. Its question is told to the user by the lead's computer. A pause of the one above it pauses it too.
- **The 20 across computers is not exact:** the start says how many places are left (`places`), and that number is not updated later. So two computers that start sessions at the same time can go over 20 together. The lead's computer asks the machines before a start only from 10 known sessions on. An older pi-web there does not know `places`.
- **Archived there:** when the session that this computer started is archived on its machine, what it has started there leaves the swarm of the lead: the list of that machine does not name an archived session as the one above.
- **A lost answer** (`swarm_starts.go`): each start has a number, the id of its place. After anything unclear this computer asks the machine at `/api/swarm-start` what became of it. The answer is the session, or that there is none; then the machine makes none for this number any more, and the place is free. A machine that does not answer is asked again once it does. The start itself is never sent twice, because an older pi-web would make two sessions. Such a one keeps no numbers, and the place stays taken for 10 minutes. The same number from the same computer gives the same session; the machine keeps the numbers for a week.
- **A fork or clone that is found later:** its last answer is a copy. It is noted as known before the session gets its place, so it is not told to the lead as a finished run.
- **pi-web ended while it created one:** at its next start it gives up every start that was open (`CloseOpenStarts`), so the computer of the lead gets a clear answer and stops asking.
- **How they stand** is asked when `/api/swarm` is, all machines at the same time, 4 seconds at most for each request: the session list, and whether each one runs. A new session waits for the list only when the swarm could be full. One that did not answer is not asked again for 15 seconds, and its sessions are shown as offline with their last name. A session that is missing in the list is archived; so are all of a machine that the user removed.
- The page is not told when something changes there, so the picture asks every 15 seconds while it is open, not on the website. Only when an order (pause, stop, resume) has arrived there, `swarm-look` tells the open pages of the swarm to read it again, without a sound.

**Reports and questions** (`swarm_away_ends.go`): this pi-web follows `/api/run-ends` of each machine with such a session, also when no browser wants notifications. An event there is only the sign to look; what has ended is read from the session itself (`/api/session`, `EndOf`). Which ends were told is on disk, so nothing is lost or told twice after an interruption, and a report comes once the machine is back. A machine that cannot be followed is looked at every minute.

- The report is the same as for a session of this computer, with "NAME on MACHINE" as its sender, and counts in the 30 runs. The text of the other machine goes through the same cleaning.
- A question is shown in the chat of the lead and answered on that machine. When this pi-web is itself used through a hub or the website, the card is not shown: that page cannot reach the machine.
- Only the last entries of a session are read, 12 and then 60, so a long one costs no more. A shell command or a compaction of the user there does not hide an end.
- When the next run there has begun already, the end before its message is the one that is told. A message into a run is no end. An end that is more than about 60 entries back is not found.
- When the session that started it is archived, the nearest one above it hears of it. With nobody left above, the session is an ordinary one of that machine, and its push is the ordinary one.
- The end of a run here asks the other machines only when nothing works here any more, so a question is told at once.
- What a machine can cause is limited: its ordinary pushes and its news of swarms share 20 notifications, and then one a minute (`mayTell`). Of the id it chose only letters, digits, `_` and `-` stand in the sender's line.
- A question stays on the page while its machine does not answer, and says so.
- "NAME is done" is not said while a machine does not answer; then the lead's end is "Response ready".
- The last answer in a fork or a clone is no run, and is not reported.

**Pause and Stop all** (`swarm_pause_away.go`): each session there gets an order, kept on disk (`swarm_away_orders`) and repeated until its machine has confirmed it, also after a restart or when the machine was off. The machine is asked at `/api/pause-session`, which no proxy passes on. It marks the session (`swarm_paused_here`), and then everything that holds for a session of a paused swarm holds for it there: the run ends at a safe point, messages wait, what it started on that machine is paused too. Resume takes back only what the order had paused.

- Each order has a higher number than all before; the numbers follow the clock. The machine does not follow one that arrives after a newer one, and says which number is the newest. An order that was not followed gets a number above that one and is sent again, so it is never taken for done.
- An end that a pause makes is not reported. The machine counts the runs that a pause has ended (`swarm_session_orders`), and this computer asks for that count when it sees an end, and keeps the last one it has seen. The count is never below the number of the newest order, so it stays above what was seen also when that database was lost. So an end of the session's own is told: one that came before the pause could end the run, and a stop of the user after he resumed it there. A run that began during the pause is not told.
- Only the computer that leads the swarm of a session gives it orders (`isLedFrom`). The machine notes which one that is when the session is started (`swarm_guest_computers`). All hubs count as one there: a hub with access to the machine can also give orders to a session that another hub started, or that no computer is noted for. It could stop such a session anyway.
- What the user does reaches every session again, also one that he has resumed on its own page. A session that was being created during the pause gets the order as soon as it is there.
- A program of an agent can pause any swarm of its computer, as it can stop any session. It can neither resume one nor give such an order: through a hub the request says that an agent sent it (`X-Pi-Web-Agent`), and the same holds for the rules of the other machine. As with the limits, this is no lock.
- A pi-web that knows no pause is told to stop its run by Stop all only. The page says that the pause did not reach it, with "Stop now".
- The page calls a pause safe only when every machine answers and nothing works there. The session's own page says that it is paused, and the user can resume that one there.

**Room and rules** (`swarm_guests`): with the request for the new session its machine gets the filled in rules, and keeps that the session belongs to a swarm elsewhere. Then it does what it does for a session of its own swarms: the first message waits while that machine has no room, by its own numbers in Settings → Swarm, and gets the rules. The proxy says for a message whether a session sent it, because what the user writes need not wait. The lead's chat has one card for each machine where sessions wait, with "Start anyway", and the user is told after 10 minutes. No event comes from there, so while such a card is shown the page looks every 15 seconds, not on the website. An older pi-web there checks nothing and adds no rules.

Not there yet: a run that the user starts there himself is reported too. What such a session starts itself is not in this swarm: it has no way here.

## Computers reached through the website

A session can also start one on another computer of the same piremotecontrol account, without
Tailscale (`internal/server/swarm_website.go`). The computer of the lead keeps the swarm as for an
added machine; only the way there is another one (`machines.Remote.Send`).

- **Key.** Such a computer is named by the connection of this one to the website and its id there,
  with a space between. When this computer is connected anew, the older sessions there are out of
  reach and shown as archived.
- **No polling.** Each request costs live time, and the website allows 600 an hour for a computer.
  News of an end names its session, and only that one is read (at most 4 requests). All sessions
  there are read after a `look`, when the own line is back, and when nothing is known. What was seen
  is kept for the pages for up to 30 minutes (`websiteSeen`), 30 seconds when the computer did not
  answer. Not known in that time: a run that the user begins there himself, until it ends. A look
  that failed is repeated three times. An open page with an open order causes one look in 5 minutes
  at most. `swarm-look` tells open pages to read `/api/swarm` again, without a sound.
- **Refusals.** Only a 403 of the pi-web there with `order_not_led_from_there` or
  `order_needs_user` is final (`OrderRefused`, `OrderNeedsUser`), and the page of the lead names the session. Switched
  off, not allowed or paused by the website keeps the order open.
- **Resume** says that the user pressed it only for a press on a page here (`Order.IsPressed`).
  A page that was opened through a hub does not count: the order ends as `OrderNeedsUser`, and the
  page says where to press.
- **Buttons** of the lead's page for one session there (`swarm_website_press.go`): the page cannot
  reach that computer, so it sends `away` to `/api/swarm` and this pi-web passes it on, once. Only
  for a press on a page. Before an answer is sent, the session is read again: a question that was
  answered elsewhere gets no second answer. When the answer got lost, the page says that it is not
  known. "Start anyway" is `do=start` at `/api/pause-session`.
- **What a session there has started itself** is known only from what was seen. When that was
  forgotten, a press looks once before it says that there is no such session. "Start anyway" is taken
  from the computer that leads the session above it (`leadComputer`); pause, stop and resume are not,
  because their numbers are kept for each session.
- **An end of a session in no swarm here** is told when somebody wrote to it with `pi-web-ctl`. The
  first one causes a look at all sessions there, the next ones nothing (`strangers`). One that was
  archived at that look and restored later is found at the next look at all.
- **Not yet:** links to such a session. This pi-web has no pages of that computer, so the user opens
  it on the website.
