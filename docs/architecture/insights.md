# Insights

`/insights` shows how much pi was used on this computer: tokens, estimated cost, working time and sessions, per day, model, project, hour and session. It opens from the session menu (⋯).

Each computer reads its own session files and nothing else. With several machines the page can add them up, see [All machines](#all-machines).

## What counts

`internal/insights/read.go` adds up one file:

- **Tokens and cost:** every `usage` that pi wrote: answers, tool results, compaction and cache warming. Cost is what pi noted, its own estimate from list prices. pi-web has no prices of its own, and a model without a known price costs 0.
- **Working time:** the time before each answer and each tool result, counted from the message before it, also one of an extension that starts a run. The time before a message of the user does not count. One step counts for 30 minutes at most, because a longer one is mostly a computer that slept. Sessions that ran at the same time are added together, so a day can have more than 24 hours.
- **Forks and clones** begin with a copy of the messages of another session. What is older than the header of such a file (`parentSession`) is left out, or it would count twice.
- **Archived sessions** count. Deleted ones do not: there is no file to read. When a file or folder cannot be read, the page says how many are missing.
- **Sessions** are those with an answer in the period. One that was used on three days is in three bars and once in the total.

## Speed

The first look reads every file, eight at a time. What each file adds up to, per quarter of an hour and model, is then kept in `insights_sessions` (in `pi-web.sqlite`) with the size and time of the file, and only files with another size or time are read again. A quarter of an hour, so that days and hours are right in every time zone. The key is the file name: archiving moves a file, and it is not read again for that.

Measured with 795 files and 1.8 GB on a busy computer: 7 seconds the first time, then about 0.04 seconds.

Raise `formatVersion` when what is stored changes or is counted differently. Everything is then read once more.

## All machines

| Path | Who | Answer |
|---|---|---|
| `/api/insights` | Only pages of this pi-web | Everything, also the names of projects and sessions |
| `/api/insights/totals` | Also a hub, the piremotecontrol website and the other computers of the account, as one of `forwardedPaths` | Numbers, and the names of providers and models. No folder, no name or id of a session |

- **The browser adds up** (`addComputers` in `web/src/index/insights.js`). Each machine is asked once per period while the page is open. There is no timer, and nothing is asked again when the user goes back to a period or to this computer alone; opening the page again shows the last answers and asks once more. So each opening is one request per machine on the website's line, and one more per other period that is looked at.
- **Who is missing is named, with the reason:** offline, its token rejected, no answer in 90 seconds, or a pi-web that is too old. An old one refuses the path, as a 403 or 404. "Try again" asks only those. A machine is either in the totals or named as missing: one that is off now does not count, also when it has answered before. An answer that does not have the expected shape (`isAnswer`) counts as none, because another computer can run any version. A machine that still counts is named too, and the others are shown already.
- **Another computer of the account can ask** for the totals too ([machine control](machine-control.md)), because the path is in `forwardedPaths`. Each request is in the log here.
- The page has no machine in its address: `/insights` is the same from everywhere. It starts with all machines when the lists show [all machines](machines.md#all-machines). The other choice has the name of the computer whose pi-web serves the page, because one can come from the page of another machine. The website has no sessions of its own and always shows all.
- "All time" has longer bars on a computer that was used for longer. That answer therefore also has the longer units in `coarser`: sessions of days cannot be added up to weeks, because one can count on several days.
- A session that exists on two computers, for example in a synchronized folder, counts on both.

## The page

`web/src/routes/InsightsPage.svelte` asks when it opens and when a period is chosen for the first time, never by timer. The four figures are buttons: the chart, the models, the projects and the largest sessions follow the chosen one, without asking again. Days and hours are those of the browser's time zone, or of this computer when it does not know that zone.

Bars are days up to 32 days, weeks from Monday up to a year, then months. The first week can begin before the period; only what is in the period counts.
