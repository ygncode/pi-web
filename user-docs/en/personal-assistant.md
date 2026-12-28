# Make pi your personal assistant

pi can do more than write code. Give it a folder of its own and a description of its job, and you have an assistant that runs on your computer, uses the model you choose and works from your phone.

## Set it up

### 1. Create a folder

```bash
mkdir ~/assistant
```

### 2. Describe your assistant

Create a file named `AGENTS.md` in that folder. pi reads it at the start of every session there.

```markdown
# My assistant

You are my personal assistant. You help me plan my days, draft messages
and remember things.

## About me

- I work remotely as a designer. My time zone is Europe/Berlin.
- I like short, direct answers.

## How to work

- My tasks are in tasks.md, my appointments in calendar.md.
- When I ask you to remember something, add it to notes.md.
- If you do not know something, say so.
- Ask before you send, delete or buy anything.
```

### 3. Start a session there

In pi-web, open **Manage Projects**, enter `~/assistant` under **Register a folder** and choose **Add**. Then open the menu beside the folder in the sidebar, choose **New session** and say hello.

### 4. Put it on your phone

Set up [pi-web on your phone](phone.md) and add it to the home screen.

> **Do you use `APPEND_SYSTEM.md`?** Earlier versions of this page told you to put that file in the folder. pi does not read it there. Rename it to `AGENTS.md`. If you want the text in the system prompt itself, move the file to `.pi/APPEND_SYSTEM.md`, open pi once in that folder in a terminal and type `/trust`: pi ignores that file in a folder you have not trusted.

## Give it something to know

Everything in the folder can help: notes, lists, documents. pi opens the files when it needs them. Name the important ones in `AGENTS.md`, so that it knows they are there.

| Assistant for | Good to put in the folder |
|---|---|
| Planning | Tasks, appointments, goals |
| The household | Shopping list, what everyone likes to eat, manuals |
| Studying | Course notes, a list of topics, how you like things explained |
| Writing | Texts you are proud of, notes on your style |

To connect it to a calendar or another service, add an [MCP server](models-and-mcp.md#add-an-mcp-server).

## Let it work on its own

Use a [schedule](schedules.md) for things that repeat:

> Every weekday at 7:00, read tasks.md and calendar.md, and tell me what matters today.

A schedule starts a new session every time. What the assistant should remember has to be in a file.

## Let it manage pi-web

You can ask it in your own words:

- "Remind me every Friday at five to write my report."
- "Start a session in ~/blog and ask it to draft this week's post."
- "Write this down in the notes."
- "Switch pi-web to dark mode."

[More about what it can do](pi-web-ctl.md)

## What to keep in mind

- The assistant has the same rights as your user on that computer. It is not limited to its folder.
- Your messages and the files it reads go to the provider of the model you chose. With a model on your own computer, they stay there.
