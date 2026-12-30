# Review the agent's code before you commit

pi-web shows what changed in the project since the last commit. You can comment on lines, as in a pull request, and send the comments to pi.

## Review the changes

1. Open the session menu (**⋯**) and choose **Diff**.
2. Read a file. The **Next file** button marks it as seen and goes on to the next one. At the last file it is called **Done**.
3. Point at a line and click the **+** beside it. On a touch screen, tap the line number first. Write your comment and save it.
4. When you are done, choose **Send comments**. The button says how many there are. All comments are now in the message box, sorted by file and line.
5. Add a sentence if you like, and send it.

- The arrows go from change to change. On a keyboard, press `N` and `P` for changes, `J` and `K` for files, and `S` for seen. `J` and `K` do not mark a file as seen.
- Lines that did not change are folded, for example **17 unchanged lines**. Click there to see them. You can comment on these lines and have them explained too. They fold again when you open the file again.
- The letter beside a file says what happened to it: **M** changed, **A** new, **D** deleted, **R** renamed. Click it to mark the file as seen. On a phone or tablet, the list also shows how many lines were added and removed.
- The list has the source files first. Tests, documents, generated and deleted files are folded under **Probably less important**. This goes by their names and folders, no model is asked.
- If a file changes after you marked it as seen, it counts as not seen again. The marks are kept in this browser.
- **All files in one page** is in the **⋯** menu.
- The button with two columns switches between old and new side by side and one column. On a phone there is always one column. Long lines wrap.
- Saved comments stay with the session until you delete them, so you can close the page and continue later. Comments on lines that are not part of a change are also listed above the send button, under **Comments outside the changes**. When everything is committed, the window lists all saved comments. A comment you have not saved is lost when you close the diff.
- The view shows every uncommitted change in the repository, including new files and changes you made yourself, also when the session runs in a folder below it. From about 2 MB on it leaves out further new files and says so. New files over 256 KB are only named.
- Folded lines cannot be shown for files that usually hold secrets, such as `.env`, for the sign-in files of pi and pi-web, or if the diff with all lines is over 2 MiB. If a file was edited after you opened the diff, close the diff and open it again to see them.

The project has to be a git repository, and the computer needs git 2.26 or newer. A git filter that is set up only in the project is not used, so its files can show as changed. If you need the filter, set it up with `git config --global`. To read a file that has not changed, use the [Files tab](follow-work.md#look-through-the-files-of-a-project).

## Ask for an explanation

If a change is hard to understand, let a model explain it:

- **Explain file**, in the **⋯** menu, explains the changes in the file you are looking at. With all files in one page, it is beside the name of each file.
- **Explain marked lines** appears when you click a line number, or drag over several. It explains only those lines.

Nothing is sent until you press one of these. Then the model gets the change or the marked lines, and the file name. It does not get your chat or other files.

> **A password or key in an ordinary file is sent too.** pi-web refuses files that usually hold secrets, such as `.env`, `.npmrc` or `id_rsa`. It goes by the name and does not look inside a file.

- Each press is one request to the model and uses tokens, as a message does.
- An explanation stays until you close the tab. If you closed it, **Show explanation** in the **⋯** menu brings it back without a new request. When the file changes, a note says that the explanation is older.
- About 24 KB fit into one request. If it is too much, mark fewer lines.
- pi-web uses the model of the session. Choose another one under **Settings → Diff review**, for each machine.

## Commit, push and open a pull request

The bar below the message box shows the branch, and one button for what comes next:

| Situation | Button |
|---|---|
| On the main branch, with changes | **Commit & push** |
| On another branch, no pull request yet | **Create PR** |
| There is an open pull request, and new changes | **Commit & push**, with **View PR** and **Merge PR** in the menu beside it |
| There is an open pull request, nothing new | **View PR**, with **Merge PR** in the menu beside it |

**Commit & push**, **Create PR** and **Merge PR** write a prompt into the message box. Nothing happens until you send it, so you can read and change it first. pi then does the work, with the `git` and `gh` you have on that computer.

Click the pencil beside the branch name to rename the branch. The main branch cannot be renamed here.

pi-web finds pull requests with the [GitHub CLI](https://cli.github.com). Install `gh` and sign in with `gh auth login`.

## Comment on something that is not code

To comment on a plan or a text, select it in the chat or in the **Artifacts** tab and choose **Annotate**. [More about annotations](follow-work.md#write-things-down)
