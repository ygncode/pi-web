# Change themes, fonts and language

Everything here is under **Settings** (`⌘,` or `Ctrl+,`). It applies to every browser that opens this pi-web.

![Appearance settings with the theme, fonts and font sizes](../assets/media/settings-appearance-dark.webp)

## Themes

pi-web has Dark, Light, Nord, Dracula, and two for the season: Christmas 2026 and New Year 2027. Dark, Light, Nord and Dracula have a new look in beta.64: the conversation stands out, the side panels are quieter, and the themes bring their own fonts. `⌘⇧L` or `Ctrl+Shift+L` switches to the next one.

![The same session in Dark, Light, Nord and Dracula](../assets/media/themes-dark.webp)

## Make your own theme

The quickest way is to ask pi in any session:

> Make me a pi-web theme that looks like Solarized Dark, and switch to it.

To write one yourself, open **Settings → Appearance → Your themes** and choose **Add theme**. A theme is a piece of CSS that sets colors:

```css
[data-theme="forest"] {
  --body-bg: #10160f;
  --surface: #151d14;
  --surface-2: #1c261a;
  --text: #e4ebe0;
  --text-soft: #b9c6b3;
  --muted: #87967f;
  --dim: #2a3727;
  --accent: #9fcf83;
  --border-accent: #9fcf83;
  --userMessageBg: #22301f;
}
```

- The name in the brackets has to be the name of the theme.
- A color you leave out keeps a dark default value. A light theme therefore has to set them all.
- Do not set `--line-height`. The layout depends on it.

All color names are in the [skill that pi uses](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes). Themes are files in `~/.pi/agent/pi-web/themes`. You can also put a `.css` file there yourself; it appears the next time you load the page.

## Fonts

You can set three fonts under **Settings → Appearance**: for the interface, for messages and for code. **From the theme** is the default. A font you choose yourself is used in every theme. The first two also have a size. **Detect installed fonts** lists the fonts on your computer, in browsers that allow it. In the others, choose **Custom** and type a name.

## Language

pi-web speaks English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ and ລາວ. The translations were made by an AI model. If something sounds wrong, [tell us](https://github.com/ygncode/pi-web/issues).

You can add a language or correct single words under **Settings → Language → Custom languages**. **Copy English keys** gives you a template. Texts you leave out stay English.

## The cat

**Cat Gatekeeper** reminds you to rest. After 25 minutes of focus, a cat covers the page for a 5-minute break. At bedtime, 23:00 by default, it sends you to sleep. You can ask for five more minutes once. The cat leaves by itself at the wake-up time, 7:00 by default.

Change the times or turn it off under **Settings → Cat Gatekeeper**. It covers only the page. pi keeps working behind it.

## Other settings

| Setting | Where |
|---|---|
| Show thoughts and tool calls in the chat | Session Display |
| Hide the CPU and memory numbers | Session Display |
| Put the cursor in the message box when a session opens on a phone or tablet | Session Display |
| Another animation beside running sessions | Sessions List |
| Sound when a response is ready | Notifications. Put your own `.mp3` files in `~/.pi/agent/pi-web/assets` |
| No greeting on New Year | Appearance |
