# Themes

Built-in themes are dark, light, nord, dracula, christmas-2026, 2027-new-year and custom (styled by the user's own `custom-themes.css`). The user can add any number of their own.

```bash
pi-web-ctl theme list                          # built-in themes, the user's themes, the active one
pi-web-ctl theme use NAME                      # switch; same as `settings set theme NAME`, but checks the name
pi-web-ctl theme add NAME --file FILE [--use]  # FILE is CSS; `-` reads stdin, or pass --css TEXT
pi-web-ctl theme update NAME --file FILE       # replace the CSS of an existing theme
pi-web-ctl theme get NAME                      # print a theme's CSS
pi-web-ctl theme remove NAME --yes             # deletes its CSS file
```

- A name is lowercase letters, digits and hyphens, up to 32 characters, and not a built-in name.
- The CSS must style `[data-theme="NAME"]` and set the color tokens below. A token left out keeps a dark default, so a light theme needs all of them.
- Never set `--line-height` in a theme: the session page needs it to stay a length (`18px`), and a unitless value collapses its spacing.
- To write a theme: put the CSS in a temporary file, `theme add NAME --file FILE --use`, then tell the user it is on. Open tabs repaint at once. To adjust it, `theme get`, edit, `theme update`.
- Do not edit files in the themes folder or `custom-themes.css` yourself.

Color tokens, by what they paint:

- Page and panels: `--body-bg`, `--surface`, `--surface-2`, `--container-bg`, `--info-bg`, `--code-bg`, `--bg`
- Text: `--text`, `--text-soft`, `--muted`, `--gray`, `--dimGray`, `--darkGray`, `--toolOutput`, `--thinkingText`
- Lines and borders: `--dim`, `--dim-2`, `--border`, `--borderAccent`, `--borderMuted`, `--border-accent`
- Accent and status: `--accent`, `--accent-color`, `--danger`, `--success`, `--error`, `--warning`, `--bashMode`
- Named colors: `--red`, `--green`, `--yellow`, `--blue`, `--cyan`
- Selection and hover: `--selectedBg`, `--selected-bg`, `--hover`
- Messages: `--userMessageBg`, `--userMessageText`, `--customMessageBg`, `--customMessageLabel`, `--customMessageText`, `--toolPendingBg`, `--toolSuccessBg`, `--toolErrorBg`
- Markdown: `--mdHeading`, `--mdLink`, `--mdLinkUrl`, `--mdCode`, `--mdCodeBlock`, `--mdCodeBlockBorder`, `--mdQuote`, `--mdQuoteBorder`, `--mdHr`, `--mdListBullet`
- Code: `--syntaxComment`, `--syntaxKeyword`, `--syntaxFunction`, `--syntaxVariable`, `--syntaxString`, `--syntaxNumber`, `--syntaxType`, `--syntaxOperator`, `--syntaxPunctuation`
- Diffs: `--toolDiffAdded`, `--toolDiffRemoved`, `--toolDiffContext`
- Thinking levels: `--thinkingOff`, `--thinkingMinimal`, `--thinkingLow`, `--thinkingMedium`, `--thinkingHigh`, `--thinkingXhigh`
- Menus: `--pi-menu-bg`, `--pi-menu-border`, `--pi-menu-item-color`, `--pi-menu-item-hover-color`, `--pi-menu-muted-color`, `--pi-menu-accent-color`, `--pi-menu-hover-bg`

Keep body text at 4.5:1 contrast or better against its background.
