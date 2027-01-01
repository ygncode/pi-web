# Insights

`/insights` shows how much pi was used on this computer: tokens, estimated cost, working time and sessions, per day, model, project, hour and session. It opens from the session menu (⋯).

It reads the session files and nothing else, and sends nothing anywhere. `/api/insights` is not in `forwardedPaths`, so neither a hub nor the piremotecontrol website can ask for it, and the page does not exist below `/m/<id>/` or on the website.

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

## The page

`web/src/routes/InsightsPage.svelte` asks when it opens and when another period is chosen, never by timer. The four figures are buttons: the chart, the models, the projects and the largest sessions follow the chosen one, without asking again. Days and hours are those of the browser's time zone, or of this computer when it does not know that zone.

Bars are days up to 32 days, weeks from Monday up to a year, then months. The first week can begin before the period; only what is in the period counts.
