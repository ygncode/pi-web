# Chat with pi in the browser

Open a session, write in the box at the bottom and press `Enter`. On a phone, tap the arrow. The answer appears while pi writes it. Every session has its own pi process, so several sessions can work at the same time.

`Shift+Enter` starts a new line. On a computer, `Shift+I` puts the cursor in the box from anywhere on the page.

Text and images you have not sent stay in the box, also when you reload the page or the app is closed. They are kept in this browser only, for up to 30 days.

If the app closes or the connection breaks while a message is being sent, pi-web checks whether it arrived. If it finds the message, the box stays empty. If not, or if it cannot tell, the text comes back with a note. Then look in the chat before you send it again: a message that starts a skill, for example, can come back although it arrived.

## Change course while pi works

You do not have to wait for pi to finish:

- **Queue** a message with `Enter`. It is sent when the current run ends.
- **Steer** with `Ctrl+Enter`, or `⌘Enter` on a Mac. pi gets the message during the current run and takes it into account.
- **Stop** the run with the stop button. It is there while the message box is empty.

![Two messages wait in the queue above the message box, with buttons to send or remove each](../assets/media/queue-dark.webp)

Queued messages are stored on your computer, not in the browser. They are sent even if you close the page. **Pause** holds them back until you resume.

With an empty message box, the arrow keys move through the queue: `E` edits a message, `Backspace` removes it and `Enter` sends it now.

## Add files and images

Type `@` and part of a name to point pi to a file or folder of the project:

![Typing @tra shows matching files in a list above the message box](../assets/media/mentions-dark.webp)

Paste an image into the box, or choose one with the paper clip. An image can be up to 10 MB, and one message up to 32 MB.

## Use commands and skills

Type `/` at the start of a message to see your prompt templates and skills:

![Typing a slash lists /compact, /reload, prompt templates and skills with their descriptions](../assets/media/commands-dark.webp)

`/reload` starts pi again for this session, so that it uses new MCP servers, extensions and skills.

Commands of pi extensions are not in this list. They were made for the terminal, and many need its screen.

## Run a command yourself

Start a message with `!` to run a command in the folder of the session, on the machine of the session:

```text
!git status
```

The output appears in the chat. pi sees it with your next message, as in pi's own terminal. With `!!` instead of `!`, pi does not see it.

- A line above the text says that it runs as a command. If you meant a message, choose **Send as message** there.
- It runs at once, also while pi works. One command can run at a time in a session.
- A command cannot ask you anything, and it has no time limit. End it with **Stop**. For anything longer, use the [terminal](browser-terminal.md).
- **The output of `!!` is saved in the session file too.** It only stays out of what the model gets. Do not use it to print a password.

## Answer questions

When pi needs a decision, it can ask with a list of answers. Click one, or write your own answer in the message box.

![A question from pi with two answers to click](../assets/media/question-dark.webp)

## Switch the model or the thinking level

Click the model name below the message box, or press `Ctrl+I` in the box, and type to search. The change applies to this session, from the next message on.

![The model list, grouped by provider, with a search field](../assets/media/models-dark.webp)

Click the thinking level beside it, or press `Shift+Tab` in the box, for more or less reasoning. To choose what new sessions start with, see [Models and MCP servers](models-and-mcp.md).

## Free up the context

The ring beside the send button shows how much of the model's context window is in use. Click it for the numbers.

![The context window: 44.5k of 1.0M tokens used, and a button to compact](../assets/media/context-dark.webp)

**Compact context** replaces older messages with a summary, so that there is room again. pi also does this by itself when the context is nearly full.

You can say what the summary should keep:

```text
/compact keep the decisions about the database
```

The whole conversation stays in the session file. Only what the model sees gets shorter.

## Ask something on the side

**btw** at the bottom right opens a small chat window for a quick question. It is a separate session, so your main conversation and its context stay as they are.
