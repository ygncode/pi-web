# 更改主题、字体和语言

这里的所有内容都在**设置**（`⌘,` 或 `Ctrl+,`）中。设置对所有打开这个 pi-web 的浏览器都生效。

![外观设置，包含主题、字体和字号](../assets/media/settings-appearance-dark.webp)

## 主题

pi-web 有 Dark、Light、Nord、Dracula，以及两个节日主题：Christmas 2026 和 New Year 2027。按 `⌘⇧L` 或 `Ctrl+Shift+L` 切换到下一个主题。

## 制作你自己的主题

最快的方法是在任意会话中让 pi 来做：

> 帮我做一个看起来像 Solarized Dark 的 pi-web 主题，并切换到它。

如果想自己写，请打开**设置 → 外观 → 你的主题**，然后选择**添加主题**。主题就是一段设置颜色的 CSS：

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

- 方括号里的名称必须是主题的名称。
- 没有写出的颜色会沿用 Dark 主题的值。因此，浅色主题必须设置所有颜色。
- 不要设置 `--line-height`。页面布局依赖它。

所有颜色名称都在 [pi 使用的技能](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes)中。主题是 `~/.pi/agent/pi-web/themes` 中的文件。你也可以自己把 `.css` 文件放进去，下次加载页面时它就会出现。

## 字体

你可以在**设置 → 外观**中设置三种字体：界面字体、消息字体和代码字体。前两种还可以设置字号。在支持的浏览器中，**Detect installed fonts** 会列出你电脑上的字体。在其他浏览器中，请选择**自定义**，然后输入字体名称。

## 语言

pi-web 支持 English、Español、Français、Deutsch、中文、日本語、Bahasa Indonesia、Bahasa Melayu、Tiếng Việt、ไทย、Filipino、မြန်မာ、ភាសាខ្មែរ 和 ລາວ。这些翻译由 AI 模型完成。如果有读起来不对的地方，请[告诉我们](https://github.com/ygncode/pi-web/issues)。

你可以在**设置 → 语言 → 自定义语言**中添加语言，或修正个别词语。**复制英文键**会给你一个模板。没有翻译的文本会保持英文。

## 猫

**猫咪守门员**会提醒你休息。专注 25 分钟后，一只猫会盖住页面，让你休息 5 分钟。到了就寝时间（默认 23:00），它会催你去睡觉。你可以请求再多待五分钟，但只能请求一次。到了起床时间（默认 7:00），猫会自己离开。

你可以在**设置 → 猫咪守门员**中更改时间或将它关闭。它只会盖住页面，pi 会在后面继续工作。

## 其他设置

| 设置 | 位置 |
|---|---|
| 在聊天中显示思考过程和工具调用 | Session Display |
| 隐藏 CPU 和内存数值 | Session Display |
| 在手机或平板上打开会话时，将光标放入消息框 | Session Display |
| 更换运行中会话旁边的动画 | Sessions List |
| 回复就绪时播放声音 | Notifications。把你自己的 `.mp3` 文件放入 `~/.pi/agent/pi-web/assets` |
| 新年时不显示问候 | 外观 |
