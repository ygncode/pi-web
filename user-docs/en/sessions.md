# Find and manage your pi sessions

pi-web lists every session that pi has saved on your computer, also those from the terminal. They are grouped by project, which is the folder a session was started in.

## Find a session

- **Projects** in the sidebar shows each project with its latest sessions.
- **Sessions** lists one project's sessions by date, with a search field.
- **`⌘K` or `Ctrl+K`** searches every project that is not [hidden](#choose-which-projects-you-see), from anywhere on the page. Until you type, it lists the open project. Before beta.65, it searched only the open project if you had no other machines.

If the sidebar is narrow, only the open tab shows its name. The others show an icon.

Search looks at names, projects, models and session IDs. It does not look into the messages.

A moving cat beside a session means that pi is working there. When it has finished, a mark stays until you open the session.

## Start a session

- **In the project you are in:** **New** at the top, or `⌘T` / `Ctrl+T`. It uses the model of the open session. Some browsers keep `⌘T` for a new tab.
- **In another project:** choose **New** in the menu beside the project in the sidebar.
- **In a new folder:** open **Manage Projects**, enter the path under **Register a folder** and choose **Add**. The folder is now in the sidebar, and you can start a session there.
- **Let pi do it:** a session can start others and hand them work. [One session manages others](manage-sessions.md)

## Choose which projects you see

To hide one project, choose **Hide** (from beta.65 on) in the menu beside it. Nothing is deleted, and what runs in it goes on. The project you are in stays until you open another one. To see it again, choose **Undo**, or select **1 hidden project** below the list and check it there.

To choose among many, open **Manage Projects** (`⌘P` / `Ctrl+P`), turn on the filter and check the projects you want. If you turn the filter on yourself, new projects stay hidden until you check them. If **Hide** turned it on, new projects still show.

## Names

Sessions name themselves. By default pi-web takes the important words of your messages, which needs no AI and costs nothing. Under **Settings → Session Titles** you can choose a model for better names, name each session only once, or turn it off.

With a model, pi-web asks it once for **every message** you send, and each time that uses a few tokens. Choose **Once per session** to ask only once, and a small, fast model. If the model fails or takes longer than 25 seconds, the session gets the simple name.

A name you give yourself is never replaced: use **Rename** in the menu beside the session.

## Move around in a long session

A long session opens with its newest messages. The earlier ones and the outline follow a moment later. Until then, the totals above the chat show **…** and the **Outline** tab says **Loading…**.

The **Outline** tab in the sidebar shows the whole conversation, including the steps of the agent and all branches. Click a line to go there.

![The outline of a session: messages and tool calls as a tree, with filters above](../assets/media/outline-dark.webp)

The filters show only your own messages, or only what you have labeled. To label a message, use the tag button that appears when you point at it.

The link button beside it copies a link to exactly that message. If you open a link to an older message, the chat stays there when new answers arrive. To follow new messages again, scroll to the newest message, click the arrow at the bottom, or send a message.

## Try another direction

- **Fork** makes a new session that ends at the message you choose. Use it to try a second idea from the same starting point.
- **Clone** copies the session as you see it. Other branches in the outline are not copied.

Both are in the session menu (**⋯**), and leave the original as it is.

## Archive or delete

The menu beside a session or project has both:

- **Archive** moves it out of the way. It is kept in the **Archive** section at the bottom of the sidebar, and you can restore it.
- **Delete** removes the files for good.

## Download a session

The **JSONL** button at the top of a session downloads the session file as pi wrote it: one JSON object per line. The files on your computer are in `~/.pi/agent/sessions`.

A session can contain file contents, command output and secrets that appeared in them, also the output of [`!!` commands](chat.md#run-a-command-yourself). Look through it before you share it.

## See tokens and cost

**Model Usage** in the session menu shows the tokens and the cost of the session for each model. The numbers come from what pi recorded.

**Insights** in the same menu, from beta.65 on, adds up all sessions on this computer, archived ones too: tokens, estimated cost and working time for the last 7, 30 or 90 days or for all time, with the models, projects and hours behind them. The first time takes a moment if you have many sessions.

- The cost is what the models cost at their API list prices. With a subscription you do not pay this amount.
- Working time is how long pi answered and ran tools. Sessions that ran at the same time are added together.
- Deleted sessions are not counted.
- With [other machines](machines.md) added, **All machines** adds them up and shows each one. A machine that is off or has an older pi-web is named, and is not in the totals.
- Your other machines send only numbers and the names of models, never sessions or projects.
