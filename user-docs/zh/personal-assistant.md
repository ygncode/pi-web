# 让 pi 成为你的私人助理

pi 能做的不只是写代码。给它一个专属文件夹，再说清楚它要干什么，你就有了一个助理：它在你的电脑上运行，用你选的模型，还能在手机上用。

## 设置步骤

### 1. 创建文件夹

```bash
mkdir ~/assistant
```

### 2. 描述你的助理

在这个文件夹里创建一个名为 `AGENTS.md` 的文件。pi 在这里每次开始会话时都会读它。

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

在 pi-web 中打开**管理项目**，在**注册文件夹**下输入 `~/assistant`，然后选择**添加**。接着打开侧边栏中该文件夹旁边的菜单，选择**新建**，跟它打个招呼。

### 4. 装到手机上

设置好[手机上的 pi-web](phone.md)，并把它添加到主屏幕。

> **你在用 `APPEND_SYSTEM.md` 吗？** 本页的早期版本让你把这个文件放在该文件夹里。但 pi 并不会读取放在那里的这个文件。请把它重命名为 `AGENTS.md`。如果你希望这些内容直接进入系统提示词，就把文件移到 `.pi/APPEND_SYSTEM.md`，然后在终端里进入该文件夹打开一次 pi，输入 `/trust`：在你尚未信任的文件夹里，pi 会忽略这个文件。

## 给它一些可以参考的资料

文件夹里的任何东西都能派上用场：笔记、清单、文档。pi 需要时会打开这些文件。把重要的文件写进 `AGENTS.md`，让它知道有这些文件。

| 助理用途 | 适合放进文件夹的内容 |
|---|---|
| 做计划 | 任务、日程、目标 |
| 打理家务 | 购物清单、家里人爱吃什么、说明书 |
| 学习 | 课程笔记、主题列表、你喜欢的讲解方式 |
| 写作 | 你得意的文章、关于你文风的笔记 |

要把它连接到日历或其他服务，请添加一个 [MCP 服务器](models-and-mcp.md#add-an-mcp-server)。

## 让它自己干活

重复性的事情可以用[计划任务](schedules.md)：

> 每个工作日 7:00，读一下 tasks.md 和 calendar.md，告诉我今天有哪些重要的事。

计划任务每次都会开始一个新会话。需要助理记住的东西，必须写在文件里。

## 让它管理 pi-web

你可以用自己的话吩咐它：

- “每周五五点提醒我写周报。”
- “在 ~/blog 里开始一个会话，让它起草本周的文章。”
- “把这个记到笔记里。”
- “把 pi-web 切换到深色模式。”

[进一步了解它能做什么](pi-web-ctl.md)

## 需要注意的地方

- 助理在那台电脑上拥有和你的用户账户相同的权限，并不局限于它自己的文件夹。
- 你的消息和它读取的文件会发送给你所选模型的提供商。如果用的是你自己电脑上的模型，这些内容就不会离开电脑。
