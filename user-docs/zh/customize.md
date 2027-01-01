# 更换主题、字体和语言

这里的内容都在**设置**里（`⌘,` 或 `Ctrl+,`）。设置会应用到所有打开这个 pi-web 的浏览器。

![包含主题、字体和字号的外观设置](../assets/media/settings-appearance-dark.webp)

## 主题

pi-web 有 Dark、Light、Nord、Dracula，还有两个节日主题：Christmas 2026 和 New Year 2027。Dark、Light、Nord 和 Dracula 在 beta.64 中换了新外观：对话更突出，侧边面板更低调，主题还自带字体。按 `⌘⇧L` 或 `Ctrl+Shift+L` 切换到下一个主题。

![同一个会话在 Dark、Light、Nord 和 Dracula 下的效果](../assets/media/themes-dark.webp)

## 制作自己的主题

最快的办法是在任意会话里让 pi 帮你做：

> “帮我做一个类似 Solarized Dark 的 pi-web 主题，然后切换过去。”

如果想自己写，打开**设置 → 外观 → 你的主题**，选择**添加主题**。主题就是一段设置颜色的 CSS：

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
- 没有指定的颜色会保留深色的默认值。因此浅色主题必须把所有颜色都设置好。
- 不要设置 `--line-height`。布局依赖它。

所有颜色名称都列在 [pi 使用的技能](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes)里。主题是 `~/.pi/agent/pi-web/themes` 中的文件。你也可以自己把 `.css` 文件放进去，下次加载页面时它就会出现。

## 字体

你可以在**设置 → 外观**中设置三种字体：界面字体、消息字体和代码字体。默认是**跟随主题**。你自己选的字体会用在所有主题中。前两种还可以设置字号。**Detect installed fonts** 会列出你电脑上的字体，但需要浏览器允许这样做。在其他浏览器中，请选择**自定义**并输入字体名称。

## 语言

pi-web 支持 English、Español、Français、Deutsch、中文、日本語、Bahasa Indonesia、Bahasa Melayu、Tiếng Việt、ไทย、Filipino、မြန်မာ、ភាសាខ្មែរ 和 ລາວ。这些译文由 AI 模型翻译。如果有读起来不对的地方，请[告诉我们](https://github.com/ygncode/pi-web/issues)。

你可以在**设置 → 语言 → 自定义语言**中添加语言，或修改个别词语。**复制英文键**会给你一个模板。没有填写的文本仍然显示英文。

## 猫咪

**猫咪守门员**会提醒你休息。专注 25 分钟后，一只猫会盖住页面，让你休息 5 分钟。到了就寝时间（默认 23:00），它会催你去睡觉。你可以请求再给五分钟，但只有一次机会。到了起床时间（默认 7:00），猫会自己离开。

可以在**设置 → 猫咪守门员**中修改时间或关闭它。它只盖住页面，pi 在后面照常工作。

## 其他设置

| 设置 | 位置 |
|---|---|
| 在聊天中显示思考过程和工具调用 | Session Display |
| 隐藏 CPU 和内存数值 | Session Display |
| 在手机或平板上打开会话时，将光标放到消息框中 | Session Display |
| 为运行中的会话换一种旁边的动画 | Sessions List |
| 回复准备好时播放提示音 | Notifications。把你自己的 `.mp3` 文件放到 `~/.pi/agent/pi-web/assets` |
| 新年不显示祝福语 | 外观 |
