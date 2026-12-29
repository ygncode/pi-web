# Choose models and add MCP servers

pi-web uses the models and logins you have in pi. It has no accounts or keys of its own.

## Log in to a provider

Log in with pi in the terminal:

```bash
pi
```

Type `/login` there and choose a provider. The models then appear in pi-web. If they do not, reload the list with the button at the top of the model menu. pi has the [list of providers](https://pi.dev/docs/latest/providers), and explains how to use [a model on your own computer](https://pi.dev/docs/latest/models).

## Choose the model for new sessions

**Settings → Default model** sets the model and the thinking level that new sessions start with. It changes pi's own setting, so it also applies in the terminal.

To change the model in one session, click its name below the message box. [More about that](chat.md#switch-the-model-or-the-thinking-level)

You can choose models of their own for [session names](sessions.md#names) and for [explaining a diff](review-changes.md#ask-for-an-explanation).

## Add an MCP server

[MCP](https://modelcontextprotocol.io) servers give pi more tools, for example for a calendar, a database or an issue tracker.

This needs pi 0.99 or newer.

1. Open **Settings → MCP Servers** and choose **Add server**.
2. Give it a name of letters, digits, `_` and `-`.
3. Choose the type:
   - **Local command** starts a program on this computer. Put the program under **Command**, and each argument on a line of its own.
   - **Remote URL** connects to a server on the network. The address often ends in `/mcp`.
4. Write one sentence about what the server offers. It helps pi to find the tools.
5. Save.

New sessions have the tools at once. In a session that is already open, send `/reload`: pi starts again for this session, with the same model and thinking level.

If the session runs on [another machine](machines.md) with pi-web beta.48 or older, `/reload` goes to the model as an ordinary message. Update pi-web there first.

For keys, use `${NAME}` to read an environment variable, so that the key is not in the file. Keys you type in are stored, and shown as `********` afterwards.

These servers are available in every project. They are stored in `~/.pi/agent/mcp.json`, which is pi's own file; you can also edit it by hand. A server that needs a sign-in is signed in to with pi, in the terminal: see [pi's page on MCP](https://pi.dev/docs/latest/mcp).

Servers in a project's `.pi/mcp.json` are not shown here.
