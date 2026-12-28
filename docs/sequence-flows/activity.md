# Sequence Flow: Activity View

The default view of a session: each run of agent work (thoughts and tool calls)
is one line in the chat, and its steps are on a timeline in the Steps panel.

```
SessionDataModel.activePath ─┐
toolbar run state ───────────┼─▶ ActivityView.rows ─▶ SessionContent
text below the entries ──────┘        │                 ├─ SessionEntry (hidesSteps)
                                      │                 └─ ActivityLine
                                      └─ openRun ─▶ StepsPanel ─▶ StepItem ─▶ StepCode
                                                    (right sidebar tab, or sheet ≤ 900px)
```

| File | Holds |
|---|---|
| `web/src/session/activity/activity-rows.js` | Pure grouping: entries → rows, step status and times |
| `web/src/session/activity/step-words.js` | Wording and icons per tool; unknown tools get generic wording |
| `web/src/session/activity/step-sections.js` | What an opened step shows |
| `web/src/session/activity/activity-view.svelte.js` | State of the view on one page; `sessionRuntime.activity` |

## Runs

Visible assistant text, a user message and every other visible entry (compaction,
model change, own `!` command, custom message, error) end a run. A question card
stays in the chat, because it waits for the user. An entry with text keeps its
`#entry-<id>` element; an entry with only steps has none.

A step is `running`, `done`, `failed`, `interrupted` (no result, run known to be over),
`cancelled` (stopped by the user, not counted as failed), `waiting` (was running
when the page last heard of it) or `unknown` (no result, and nothing says whether it still
runs; the step says "no result" and is not counted as failed). Only the last run of the path can
be live.

That pi-web knows of no run does not prove that a call was interrupted: another
pi-web on the same agent directory, or a pi without the pi-web extension, may be
running it. What counts is a later message, a stop reason, or that this page saw the
run end in this pi-web's own worker (`setRunState(…, { isOwnRun })`).
 When a run ends, calls without a result wait for the reload that follows
(`confirmRunEnd()`, at most 10 s) before they count as interrupted, because the last
results can arrive after the news that it ended.

## Images

A line, and each step in the panel, shows an image icon when a result of its steps has
an image; `imagesText()` gives the number to screen readers. Steps come from loaded
entries only, and the outline stub of a result does not say whether it has images. So a
line that begins in messages not loaded yet covers its loaded steps, as its step
count does, until the earlier messages are loaded.

## Times

pi writes `durationMs` on tool results in newer versions; older files do not have it. For a
call that was the only one of its message, the time between the message and its
result is used. Older calls that ran together show no time. A run lasts from its
first step's start to its last step's end.

## Entries that are not in the chat

`createSessionNavigator` asks `sessionRuntime.activity` when an entry has no
element. `reveal()` opens the panel at the step (links, outline clicks); `lineOf()`
only finds the line (loading earlier messages, the reading position).

Annotations are stored as an entry id with offsets into the old view's text. In the
Steps panel, `data-anchor-id` names the entry an element shows. `locateAnnotation()`
uses the stored offsets only where they lead to the annotated text and searches for
the text otherwise. When the text occurs several times in the entry, that marks the
first one, because the offsets do not say in which view they were made.

A link to a call names its result entry. A thought has no entry of its own: a link to
a thought in a message with text leads to that message.

## Setting

`pi-web:v1:toggle:activity`, on by default, with a per-session choice like the other
display toggles (`web/src/session/ui/toggle-state.js`). While it is on, Thinking,
Tools and Tool output have no effect: their buttons are hidden, their keys do
nothing and their saved values stay.

## Adding wording for a tool

Add an entry to `TOOLS` in `step-words.js` with `icon`, `running`, `done`, `preview`
and `summary`, and its texts to `en.js`. Every phrase is a whole translated string;
never join English fragments.

## Look

A run is a block as wide as its words, 8px below the text it belongs to and a full
line above what follows. A run of only thoughts leads to the text after it, so there
the distances are the other way round. In this view the time of a message stands at
the right of its first line instead of on a line of its own. Its place is always wide enough
for the message's four buttons, which replace it while they show, so they cover no
text and move nothing. The rules are in
`session.css` under "Activity view" and use the theme's own colors.
