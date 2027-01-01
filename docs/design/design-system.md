# `pi-web` Design System Specification

This document details the core design system for `pi-web`. The design system is styled purely using standard **CSS Custom Properties** (Variables). This design system is responsive, highly performant, handles instant client-side transitions, and permits deep user customizability.

---

## 1. Core Principles

1. **Fonts come with the theme:** The four main themes bring their own, from pi-web itself. Other themes start with a clean monospace stack. A font the user picked always wins.
2. **Dark by Default:** A visual footprint that is comfortable for long hours of pairing.
3. **Fully Semantic Visual Tokens:** No hardcoded hex values in CSS rules or component styles. Every color, border, padding, and layout attribute references semantic tokens. (Note: `<meta name="theme-color">` requires a literal color value and is the sole exception.)
4. **Zero Compilation Overhead:** Themes are resolved purely at runtime by the browser, removing the need for server-side CSS precompilation.
5. **User Themes:** Anyone can add their own themes, from Settings, by dropping a CSS file into a folder, or by asking the agent.

---

## 2. Built-in Premium Themes

`pi-web` packages six highly polished, built-in themes out of the box:

### A–D. Dark, Light, Nord and Dracula

They share one design and differ only in their colors. The conversation in the middle is the focus; the top bar and the two side panels are one flat surface of another shade, and their text is quieter until the pointer or the focus is in them.

| | Page (`--c-paper`), `theme-color` | Top bar, side panels (`--c-side`) | Accent |
|---|---|---|---|
| **Dark** | `#182033` | `#0f1522` | `#7fabf5` blue |
| **Light** | `#f2f5fb` | `#e2e7f1` | `#1a56c4` blue |
| **Nord** | `#2e3440` | `#272c36` | `#88c0d0` frost |
| **Dracula** | `#282a36` | `#1f2029` | `#8be9fd` cyan |

- **Colors** (`theme.css`): each theme has eleven, `--c-paper`, `--c-side`, `--c-block`, `--c-line`, `--c-primary`, `--c-body`, `--c-quiet`, `--c-accent`, `--c-ok`, `--c-warn` and `--c-bad`. One rule for all four gives every token one of them. To change a color, change it there; the page and the bar color are also in `BODY_BGS` / `CHROME_BGS` of `web/src/shared/theme.js` and in the two boot scripts of `live_page.go`, and `TestBootColorsAreThoseOfTheStylesheet` compares them.
- **Everything else** (`built-in-look.css`): which font is where, the calmer blocks for thinking, tools and diffs, and the side panels. All of it is inside one rule for the four themes, so the seasonal themes, Custom and the user's own do not get it. It is the last built-in stylesheet, and uses the fonts only through `--font-*`.
- **Fonts** (`fonts.css`, `internal/ui/fonts.go`): Chakra Petch for headings and buttons (`--font-sans`), IBM Plex Sans for the interface (`--font-interface`), JetBrains Mono for messages and code (`--font-content`, `--font-code`). The files are in the binary, in `internal/ui/embedded/fonts/` with their licenses (SIL Open Font License), and are served at `/fonts/`; no page asks another site for a font. They cover Latin with its extensions and Vietnamese, a browser fetches only the parts a page needs, and other scripts use the fonts of the device. The app starts when the fonts of the theme are there (`themeFontsLoaded()`, 3 seconds at most): a session opens at a message, and a font that came later would wrap the text above it anew.
- **Contrast:** text has at least 4.5:1, also in a side panel that is not in use. `theme-contrast.spec.ts` checks it.

### What a theme gets that leaves tokens out

The `:root` rule of `theme.css` has a value for every token: a dark palette on `#111116`, which was pi-web's Dark before. The user's own themes and Custom are built on it, so its values must stay.

### E. Christmas 2026 (`[data-theme="christmas-2026"]`)
- **Theme Color:** `#0f1f1a`
- **Contrast Style:** Evergreen night with gold accents (`#e9c46a`) and cranberry messages. Unlike the others it also decorates the page (falling snow, string lights, candy-cane ribbons, pines), so it lives in its own stylesheet, `christmas-2026.css`. Its animations stop under `prefers-reduced-motion`.

### F. New Year 2027 (`[data-theme="2027-new-year"]`)
- **Theme Color:** `#0b0e23`
- **Contrast Style:** Midnight blue with gold foil accents (`#f2c66d`) and royal purple messages. It decorates the page too (starry sky, city skyline, gold foil buttons) and lives in `2027-new-year.css`. Nothing loops behind the text: fireworks play once when the page opens and once each time a run starts (keyed off `.pi-chat-status.running`). That motion is CSS on still images, because a browser plays an SVG image's own animation once and never restarts it.

### How the two seasonal themes are loaded

Their stylesheets are heavy (19 KB and 54 KB, mostly inline SVG artwork), so no page inlines them. A page pays for one only while that theme is in use:

1. **Page load.** When the saved theme is a seasonal one, the server links its stylesheet in `<head>`, after the built-in styles and before the user's (`ui.seasonalThemeLink`):
   ```html
   <link rel="stylesheet" href="/themes/2027-new-year.css" data-builtin-theme="2027-new-year">
   ```
   A stylesheet link blocks rendering, so the first paint, and every reload, already has the theme. The login gate links it the same way, from the theme cookie. On any other theme nothing is linked and nothing is fetched.
2. **Serving.** `/themes/<name>.css` serves both user themes and these two (`ui.SeasonalThemeCSS`). The built-in ones carry an `ETag` and `Cache-Control: no-cache`, so a reload revalidates and gets a `304`, not the artwork again. The built-in name always wins over a user file of the same name.
3. **Switching.** `showTheme()` in `web/src/shared/theme.js` adds the `<link>` when a seasonal theme is picked and sets `data-theme` only once it has loaded, so the page never shows the theme half-styled; the previous theme stays until then. The Settings menu, the theme shortcut and a theme change arriving over SSE from another tab all go through it. A stylesheet that fails to load is removed and the theme is not applied.
4. **Export.** An export or shared snapshot cannot link back to the server, so it embeds the chosen seasonal theme in `<style data-builtin-theme>`, and only that one. Its theme toggle offers a seasonal theme only when that element is present.

---

## 3. User Themes

Users add as many themes of their own as they like. Each is one stylesheet, `~/.pi/agent/pi-web/themes/<name>.css`, that styles the selector `[data-theme="<name>"]`.

### Three ways to add or remove one

| Way | How |
|---|---|
| Settings | **Settings → Appearance → Your themes**: add, edit or remove a theme and switch to it. |
| Folder | Put `<name>.css` in `~/.pi/agent/pi-web/themes/`, or delete it. It is picked up the next time a page loads. |
| Agent | `pi-web-ctl theme add\|update\|remove\|use\|list\|get` through the `pi-web` skill. |

Settings and the agent go through `GET/POST /api/themes`; all three end up as the same files.

### Rules

- **Name:** 1–32 lowercase letters, digits or hyphens, starting with a letter or digit, and not a built-in name (`dark`, `light`, `nord`, `dracula`, `christmas-2026`, `2027-new-year`, `custom`). The server uses the name in a file path, a URL, an HTML attribute and a script string, so nothing else is accepted (`ui.ValidUserThemeName`).
- **CSS:** any CSS is accepted. The API only checks that it mentions `[data-theme="<name>"]`. A file put in the folder by hand is not checked at all.
- **Do not set `--line-height`.** `session.css` defines it on `:root` as a length (`18px`) and uses it for padding, margins and gaps. A theme that sets a unitless value such as `1.5` overrides it and collapses the session page's spacing. The built-in blocks in `theme.css` do set `--line-height: 1.5`, but the `:root` rule in `session.css` comes later with the same specificity and wins. A user theme's stylesheet loads after both, so its value would win instead.

- **Fonts:** a theme may set `--font-sans`, `--font-interface`, `--font-content` and `--font-code`. They show as long as the user has **From the theme** in the font settings, which is the default. A font the user picked comes later, in `#pi-web-fonts`, and wins.

### How it works under the hood

1. On every page request the server lists the folder and links one stylesheet per theme, after `/custom-themes.css` and before the boot scripts:
   ```html
   <link rel="stylesheet" href="/themes/ghosty.css" data-user-theme="ghosty">
   ```
   One file per link, not one combined file, so a theme can start with its own `@import` (web fonts).
2. `/themes/<name>.css` is public, like `/custom-themes.css`: the login gate links it before the user authenticates. `/api/themes` requires auth.
3. The theme toggle and the Settings menu read the theme list from those `<link data-user-theme>` elements, so no theme list is hardcoded for user themes.
4. A save or remove broadcasts a `themes` SSE event (`{themes, changed}`) on `__all__`. Every open tab adds, drops or refetches the matching stylesheet (`web/src/shared/user-themes.js`), so a theme edit repaints live.
5. Removing the active theme sets the theme back to `dark` and broadcasts `settings`.
6. An export or shared snapshot embeds the CSS of the chosen theme in a `<style data-user-theme>` element, since it cannot link back to the server. Only the chosen theme is embedded.
7. A user theme has no icon of its own and shows the Custom one.

### Example

```css
[data-theme="ghosty"] {
    /* ── Main Canvas ── */
    --body-bg: #282c34;
    --surface: #21252b;
    --surface-2: #30353f;
    --text: #ffffff;
    --text-soft: #c5c8c6;
    --dim: #434955;
    --accent: #81a2be;
    --border-accent: #81a2be;

    /* ── Syntax Overrides ── */
    --syntaxKeyword: #b294bb;
    --syntaxString: #b5bd68;
    --syntaxComment: #969896;

    /* ... any token left out keeps its value from :root in theme.css */
}
```

### The color of the app window

Before the page arrives, the browser paints the window of the installed app and its title bar. Both take a literal color, which `ui.ThemeBackground()` reads from the theme's `--body-bg`. It understands colors and `var(--other)`. A theme that computes its background (`color-mix()`) gets the one from `:root` there; the page itself corrects the title bar as soon as its stylesheets are loaded.

- **`theme-color` tag:** in the first HTML, for every theme. While the start logo covers the page it is `--body-bg`, afterwards the color of the top bar. In the app with its own title bar (`window-controls-overlay`) that is `--chrome-bg`, which the browser computes for themes that are not built in.
- **Manifest:** `background_color` and `theme_color` follow the theme only for whoever is signed in. Everyone else gets the neutral `#0e0e13`, so the public route does not tell the theme. The page links it with `crossorigin="use-credentials"`, or the browser would leave the cookie out.
- **After a theme change** Chrome and its relatives still open one window in the old color: they compare the manifest while the app is open and use the new one at the next start. Chrome on Android can take days. iOS does not reliably use these colors.

### The legacy Custom theme

Before user themes there was one slot: `~/.pi/agent/pi-web/custom-themes.css`, styling `[data-theme="custom"]` and picked as **Custom**. It still works unchanged, is still served at `/custom-themes.css`, and is embedded in exports when Custom is the chosen theme. New themes belong in the themes folder.

---

## 4. Design Tokens Manifest

Every component (the index list cards, sidebar tree, chat bubbles, buttons, and command palette) uses this unified variable taxonomy:

### Colors & Surfaces
- `--body-bg`: Main screen canvas background.
- `--surface`: Background of primary cards, panels, and sheets.
- `--surface-2`: Hovers, action lists, active states.
- `--frame-bg`: What lies around a sheet in the new look (Diff window), a touch darker than `--body-bg`.
- `--text-quiet`: Text that is less important but must be readable, at least 4.5:1 on the frame and the sheet. Prefer it to `--muted`.
- `--font-interface`: The font of the screens in the new look. It is the interface font if the user picked one, else that of the theme, else the font of the device.
- `--sheet-bg`: The sheet that code in the diff lies on, a touch lighter than `--body-bg`. It follows `--body-bg`, so a theme need not set it.
- `--diff-added-bg`, `--diff-removed-bg`, `--diff-added-word-bg`, `--diff-removed-word-bg`: Backgrounds of added and removed lines in the Diff window, and of the changed words in them. They are made from `--sheet-bg` and not from `--toolDiffAdded`, so that they differ clearly in every theme. A theme can set its own.
- `--sheet-line`: The quiet line on that sheet, for example between the two columns of a diff.
- `--text`: High-contrast body and title copy.
- `--text-soft`: Lower contrast descriptive labels.
- `--muted`: Extremely low-emphasis metadata. Too pale for names people have to read: inactive sidebar tabs mix in 30% `--text`.
- `--dim`: Outer dividing rules and borders.
- `--dim-2`: Inner subtle divisions.
- `--accent`: Brand focus, highlight borders, and state changes. The knob of a switched-on setting is white or near-black, whichever suits the accent's lightness, so a theme needs no color for it. `theme-contrast.spec.ts` checks both in every built-in theme.

### Syntax Highlighting & Diffs
- `--syntaxKeyword`: Language keywords.
- `--syntaxComment`: Code comments.
- `--syntaxString`: String literals.
- `--toolDiffAdded`: Inline git addition rows.
- `--toolDiffRemoved`: Inline git deletion rows.

### Common Components
- **Buttons (`.btn-primary`, `.btn-secondary`):**
  - Rounded borders: `6px`.
  - Margin padding: `8px 14px`.
  - Inherited color-transitions: `0.12s ease`.
- **Inputs (`input[type="text"]`):**
  - Soft-shadow focus rings mapping `--accent`.
  - Complete padding alignment with adjacent buttons.
