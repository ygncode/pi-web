# Telegram bot

The owner of a pi-web can write to pi from the Telegram app. `internal/telegram` is the client of Telegram's Bot API, `internal/server/telegram.go` the bot, `telegram_api.go` what Settings → Telegram uses.

**Off until it is set up.** Without `~/.pi/agent/pi-web/telegram.json` pi-web makes no connection. It asks Telegram for messages itself (long polling), so it needs no open port.

## Who may use it

**One person: the paired owner,** by the number of the Telegram account, and only in the private chat with the bot (`Message.IsPrivateFromUser`, `telegramBot.handle`). Groups, channels, bots and edited messages are ignored. Nobody else gets an answer, not even a refusal.

- **Pairing:** Settings shows a link with a random code (130 bits), once to the page that asks. It is in memory only, works once, for 10 minutes, and only while there is no owner. A new code replaces the one before.
- **The owner has this user's rights here.** The folder is where pi starts, not a sandbox. So whoever has the Telegram account has the computer. Settings says so before it asks for the token.
- Another bot, or "Disconnect account", takes the owner away. Messages that still wait are dropped then, as when the bot is switched off. A run that has begun goes on, without an answer in Telegram.

## The token

- `telegram.json` is written in one step, mode 0600, with an access list of its own on Windows. On Unix it is not used when others can read it. The Files tab, Diff and previews do not show that folder (`internal/ownfiles`).
- No answer of the API has it. It is part of each address at Telegram, and Go puts addresses into its errors: `Client.call` takes them out. The client follows no redirect, and replaces the token in every text that it sends.
- `/api/telegram` takes changes only from pi-web's own page (`auth.FromOwnPage`). It is not one of `forwardedPaths`, so neither a hub nor the website reaches it. A headless pi-web has no bot.
- **pi can read the file,** as every other key of this user. Without `PI_WEB_TOKEN` any program of this computer, so also pi, can send the `Origin` of the page itself and set the bot up. This protects it from other users, pages and logs, not from pi.
- `PI_WEB_TELEGRAM_API` is for tests. It accepts only `http` at an IP address of this computer, so the token cannot be sent elsewhere with it.
- Uninstalling removes the file by the rules for [the website's key](remote-control.md#connecting). Otherwise a pi-web installed later would listen to the bot by itself.

## The way of a message

1. `receive` fetches it. Its number is saved before anything is done with it, so **a message is taken at most once**: one that runs twice is worse than one that has to be sent again.
2. It goes into the [chat queue](../sequence-flows/chat.md) of the bot's session with the source `telegram`. The queue has the order, restarts, and runs in a terminal. The session is made with the first message, in the folder from Settings. `/new` makes another.
3. `collect` sends the last answer, the error, or the question of pi when the session is idle. `Seen` is the last entry that was dealt with, so each is sent once, also after a restart.

**An answer goes to Telegram only when nobody else has written since the last one** (`collect`). It looks for messages of a user in the session file itself (`sessions.UserTextsFrom`), which also has those from a terminal while no pi-web ran. The only one allowed is the message that the bot gave to pi, known by its hash. Otherwise the owner is told that the answer is in pi-web, and nothing more goes to Telegram until he writes there again. A background job that ends later still reports to Telegram, because no user wrote.

- When an extension of pi changes the text of a message, its hash is another one, and the answer stays in pi-web.
- pi puts another text in the place of a command such as `/skill:name`. After one of these a single message of any text is allowed. So when such a command leaves no message, and somebody writes into that same run in a browser, this answer gets to Telegram.

**A message runs only with a permit that still holds.** Its source in the queue has the `permit` from `telegram.json` and the number of `/stop` so far. Switching off, disconnecting the account, removing the bot, another folder and `/stop` end it. The queue drainer asks `mayRun` when it takes a message and again once the message is in line for pi, and `Manager.HoldBack` stops those in line that pi does not have yet, under the lock with which a message is given to pi. So each is either held back, or pi has it and `/stop` aborts it. So also one that comes back to the queue does not run, and neither does one from before, when the file was removed or damaged while no pi-web ran. Once pi has a message, only Stop ends it.

| | |
|---|---|
| More than an hour old when it is fetched | Not run; the owner is told. By the clock of this computer |
| Written while the bot was off | Dropped by Telegram (`drop_pending_updates`) when it is switched on |
| 20 messages wait | The next one is refused |
| `/stop` | First drops the waiting messages from Telegram, then stops pi. Those from the browser stay |
| A long answer | At most 5 messages of 4096 characters |
| Telegram does not answer | Tried again, up to once a minute. The last 50 texts are kept, in memory only, and the owner is told when older ones were left out. The answers are in the session |

Answers are plain text without link previews: for a preview Telegram opens the address, which a model wrote and could carry data out with.

## Another program with the same bot

Telegram gives each message to one program. With a webhook the token is refused when it is entered. Otherwise Telegram answers 409, for example while the pi extension `pi-telegram` uses the same bot; Settings says so. That extension is for one open session and keeps its own token; both work side by side with two bots.

## Limits

Text only. One owner. The bot's own texts are in English. Telegram stores the messages, not end-to-end encrypted.

## Tests

`internal/server/telegram_test.go` and `e2e/tests/telegram.spec.ts` have a stand-in for Telegram's server. No test needs a real token, and none may have one.
