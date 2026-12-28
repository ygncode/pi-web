# 让 pi 成为你的个人助理

pi 能做的不只是写代码。给它一个专属文件夹，再说明它要做什么，你就有了一个助理：它运行在你的电脑上，使用你选的模型，在手机上也能用。

## 设置

### 1. 创建文件夹

```bash
mkdir ~/assistant
```

### 2. 描述你的助理

在这个文件夹里创建一个名为 `AGENTS.md` 的文件。pi 在那里每次开始会话时都会读取它。

```markdown
# My assistant

You are my personal assistant. You help me plan my days, draft messages
and remember things.

## About me

- I work remotely as a designer. My time zone is Europe/Berlin.
- I like short, direct answers.

## How to work

- My tasks are in tasks.md, my appointments in calendar.md.
- When I ask you to remember something, add it to notes.md.
- If you do not know something, say so.
- Ask before you send, delete or buy anything.
```

### 3. 在那里开始一个会话

在 pi-web 中打开 **管理项目**，在 **注册文件夹** 下输入 `~/assistant`，然后选择 **添加**。接着打开侧边栏中该文件夹旁的菜单，选择 **新建**，打个招呼吧。

### 4. 装到手机上

设置好[在手机上使用 pi](phone.md)，并把 pi-web 添加到主屏幕。

> **你在用 `APPEND_SYSTEM.md` 吗？** 本页的早期版本让你把这个文件放进该文件夹。pi 不会读取放在那里的这个文件。请把它重命名为 `AGENTS.md`。如果你希望这些文字直接进入系统提示词，请把文件移到 `.pi/APPEND_SYSTEM.md`，在终端里进入该文件夹打开一次 pi，然后输入 `/trust`：在你尚未信任的文件夹里，pi 会忽略这个文件。

## 给它一些可以了解的内容

文件夹里的任何东西都能派上用场：笔记、清单、文档。pi 需要时会打开这些文件。在 `AGENTS.md` 里写明重要的文件，这样它就知道有这些文件。

| 助理用途 | 适合放进文件夹的内容 |
|---|---|
| 做规划 | 任务、约会、目标 |
| 打理家务 | 购物清单、每个人爱吃什么、说明书 |
| 学习 | 课程笔记、主题清单、你喜欢怎样的讲解方式 |
| 写作 | 你得意的文章、关于你写作风格的笔记 |

要把它连接到日历或其他服务，请添加一个 [MCP 服务器](models-and-mcp.md#add-an-mcp-server)。

## 让它自己干活

重复性的事情可以用[计划任务](schedules.md)：

> 每个工作日（周一至周五）7:00，读取 tasks.md 和 calendar.md，告诉我今天有哪些要紧事。

计划任务每次都会开始一个新会话。需要助理记住的内容，必须写在文件里。

## 让它管理 pi-web

你可以用自己的话吩咐它：

- “每周五五点提醒我写周报。”
- “在 ~/blog 里开始一个会话，让它起草本周的文章。”
- “把这个记到笔记里。”
- “把 pi-web 切换到深色模式。”

[进一步了解它能做什么](pi-web-ctl.md)

## 需要注意

- 助理在那台电脑上拥有和你的用户账户相同的权限。它并不局限于自己的文件夹。
- 你的消息和它读取的文件会发送给你所选模型的提供商。如果使用你自己电脑上的模型，这些内容就留在本机。
