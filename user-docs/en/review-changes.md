# Review the agent's code before you commit

pi-web shows what changed in the project since the last commit. You can comment on lines, as in a pull request, and send the comments to pi.

[![A comment is written on a changed line, the review is sent to pi, and pi fixes the code](../assets/media/review-poster-dark.webp)](../assets/media/review-dark.mp4)

## Review the changes

1. Open the session menu (**⋯**) and choose **Diff**.
2. Point at a line and click the **+** beside it. Write your comment and save it.
3. When you are done, choose **Submit review**. All comments are now in the message box, sorted by file and line.
4. Add a sentence if you like, and send it.

![Two changed files side by side, with a comment on line 13](../assets/media/diff-dark.webp)

- **Split** shows old and new side by side. **Unified** shows them in one column.
- Comments are saved with the session until you delete them, so you can close the page and continue later.
- The view shows every uncommitted change in the folder, including new files and changes you made yourself. Very large ones are shortened: the view stops at about 2 MB, and new files over 256 KB are only named.

The project has to be a git repository.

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
