# See what the agent did

pi reads files, runs commands and edits code before it answers. pi-web shows each run of that work as one line in the chat, so the conversation stays easy to read. Click the line to see every step.

![A session in pi-web: the chat in the middle with one line for the agent's work, and its 13 steps in a panel on the right](../assets/media/session-dark.webp)

This is the **activity view**. It is on by default.

## Read the line

A line such as *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* tells you what happened and how long it took. While pi is working, it shows the current step, a timer and the latest thought. A small image icon means that at least one step has an image, such as a screenshot pi looked at.

*1 failed* means that a step returned an error, for example a test run. Agents often fix the cause in the next steps, so read the answer below before you worry.

## Open the steps

On a computer the steps open in a panel on the right. On a phone they open in a sheet. Click a step for its details:

- **Commands** with their output and exit code
- **Edits** as a diff
- **Files** pi read or wrote, including images. In a long session, an image loads when you open its step
- **Thoughts**, if the model shares them

![The opened step shows the command, its output and the exit code](../assets/media/steps-dark.webp)

Each step has buttons to copy a link to it, to label it, and to fork the session from there.

## See everything in the chat instead

Press `A`, or click **Activity** at the top of the session, to turn the activity view off for this session. Thoughts, tool calls and their output are then in the chat itself. These keys show and hide them:

| Key | Shows or hides |
|---|---|
| `T` | Thoughts |
| `O` | Tool calls |
| `P` | Tool output |

To change what every session starts with, open **Settings → Session Display**.

## Open the files pi made

Pictures, videos and sounds that pi makes or mentions show in the chat, wherever they are on the computer. Press a picture to enlarge it, and go to the next one with the buttons, the arrow keys or a swipe. A web page or a Markdown document shows as a card that opens its preview.

Pictures from the web do not load by themselves, because their server would see that you read the message. They are links.

The **Artifacts** tab on the right collects the files pi wrote and longer pieces of code from the chat. Markdown, HTML and SVG files have a preview, and you can switch to the source. An HTML page runs with the files beside it, such as its pictures, styles and scripts. It cannot reach pi-web. If you leave a page open for long, for example while the computer sleeps, it can lose access to its files. A line above it then says so, with a button to open it again.

For a session on [another machine](machines.md), files show in the chat only if that machine has beta.63 or newer.

![The Artifacts tab shows a preview of an HTML page that pi made](../assets/media/artifacts-dark.webp)

- By default the list shows only Markdown and HTML files. Change **Settings → Artifacts → Include filter** to see others.
- HTML and SVG previews run in a sandbox and cannot load anything from the internet, so such a page looks incomplete there.
- pi-web knows only the changes it saw in the conversation. If a command changed a file later, the file on disk is newer.

## Look through the files of a project

The **Files** tab on the right shows the files in the folder of the session, on the machine of the session. You can read, edit, create, rename and delete files there.

- **All files** is a tree: a click opens or closes a folder in its place. The arrow keys work too: right opens a folder, left closes it. The search looks at names and paths, not into the files.
- A text file shows with line numbers and colors. Markdown opens as **Preview**; **Code** shows its text.
- Files that git ignores are hidden. Turn on **Show ignored files** to see them.
- **Changes** lists what is not committed yet in this folder, with **Staged** and **Not staged** apart. A file you changed again after staging it is in both. **Review diff** opens the [diff](review-changes.md), which covers the whole repository.
- Under **Changes**, **Edited in this session** marks the files that pi changed with its tools for writing and editing. Files changed by a command have no mark.
- Only text up to 1 MB is shown. Links to other files or folders cannot be opened.
- Files that usually hold secrets, such as `.env` or `id_rsa`, are listed but not shown. This goes by the name: a password in an ordinary file is shown. The [diff](review-changes.md) does not hide such files: it shows a new `.env` that git does not ignore.
- The files in which pi and pi-web keep their own sign-in data are not shown here or in the diff. [What that means](security.md#what-pi-web-does-to-protect-you)

The list does not follow changes by itself. Use the refresh button. For a session on [another machine](machines.md), that machine needs beta.51 or newer to show files, and beta.53 or newer to edit them. The tree, the new editor, the two lists under **Changes** and the mark came with beta.65.

### Edit a text file

Open the file and choose **Edit**. **Save**, or `⌘S` / `Ctrl+S`, writes your changes to disk. **Changes** shows first what you changed, and for Markdown, **Preview** shows the result. Editing is on by default. To turn it off on a machine, open its settings and turn off **Allow editing in Files** under **Other machine options**.

- You can edit existing text files up to 1 MiB inside the session folder. Files that may hold secrets, Git metadata, and links are not editable.
- Unsaved drafts stay in the same browser tab across reloads. Find them under **Unsaved drafts**, even if a file was removed. You can copy your text if the file can no longer be saved here.
- If someone changed the file on disk, pi-web keeps your draft. Choose **View disk version** to see what changed. **Overwrite disk version** replaces that version with your draft.
- `Tab` indents. To leave the text with the keyboard, press `Esc` and then `Tab`. `Esc` twice closes the editor and keeps your draft. **Cancel** throws it away, and asks first.
- Above the text you choose spaces or tabs, and whether long lines wrap. The browser remembers both.

### Create, rename and delete

**Manage**, beside the name of the folder or file, has **New file**, **New folder**, **Rename** and **Delete**. In the list, it is for the folder you opened last.

- Deleting is permanent and asks first. Only empty folders can be deleted.
- The machine needs beta.56 or newer. **Allow editing in Files** turns this off too.

## Write things down

The panel on the right also has two tabs for notes:

- **Scratchpad** is a page of notes for the whole project. `Escape` shows the preview, and `i` in the preview goes back to the text.
- **Annotations** are comments on a piece of text. Select text in a message or file and choose **Annotate**. You can send all your notes to pi at once. If a note cannot be saved, it stays in the list with a **Try again** button until you close the tab.

## Hear when it is done

**Settings → Notifications** turns on a sound and a notification when a response is ready. While you look at the session that finished, you hear the sound and get no notification. [Notifications on a phone](phone.md#get-a-message-when-pi-is-done)
