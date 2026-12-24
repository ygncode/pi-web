# pi-web 作为你的私人助理

pi-web 不只是用来编程的——你还可以把它变成住在你电脑里的**个人 AI 助理**，就像拥有自己的 OpenClaw 或 Hermes。

## 工作原理

你在自己的机器上创建一个专用文件夹——那就是你助理的“家”。在文件夹里放入一个 `APPEND_SYSTEM.md` 文件，用它来定义你的助理是谁、它知道什么，以及它如何行事。pi-web 为你提供了漂亮的聊天界面，让你可以从任何设备与它对话。

## 分步操作

### 1. 创建你的助理文件夹

在你电脑上选一个文件夹。类似这样：

```
~/my-assistant/
```

### 2. 定义你的助理

在该文件夹中创建一个 `APPEND_SYSTEM.md` 文件。在这里告诉 pi 你的助理是谁：

```markdown
# My Personal Assistant

You are Jarvis, my personal AI assistant. You help me with:

- Daily planning and reminders
- Research and summarization
- Drafting emails and messages
- Brainstorming ideas
- Keeping track of things I mention

## About me

- I'm a software engineer who works remotely
- I have a cat named Pixel
- I prefer short, direct answers
- My timezone is PST

## Rules

- Be concise — I value brevity
- If you don't know something, say so
- Proactively remind me of things I asked you to track
```

pi 会自动把它附加到每次对话的系统提示词中，因此你的助理始终知道你是谁，以及该如何帮助你。

### 3. 在该文件夹中启动会话

在 pi-web 中，新建一个指向 `~/my-assistant/`（或你给它起的任何名字）的会话。就这样——你已经在和你的私人助理对话了。

### 4. 随时随地使用

在你的手机、平板或笔记本电脑上将 pi-web 安装为 PWA。你的助理始终在线——随时向它提出任何问题。

## 为你的助理准备的创意

| 角色 | 在 APPEND_SYSTEM.md 中放入什么 |
|---|---|
| 🧠 **生活教练** | 你的目标、正在培养的习惯、日记提示 |
| 🏠 **家庭管家** | 购物清单格式、家庭成员的偏好、膳食规划 |
| 💼 **工作伙伴** | 你的角色、当前项目、会议记录格式、公司背景 |
| 📚 **学习伙伴** | 你在学什么、偏好的讲解风格、测验模式 |
| ✍️ **写作助手** | 你的写作风格、语气偏好、常用的格式 |

## 添加更多上下文

你可以在助理文件夹中放入任何有助于 pi 更有用的内容：

- `notes/` — 你的助理可以读取的参考文件
- `context.md` — 关于你的生活或工作的背景信息
- `projects.md` — 当前项目及其状态

pi 可以读取该文件夹中的文件，因此你提供的上下文越多，它就越出色。

## 让 pi-web 做事

在 `pi install npm:@ygncode/pi-web@beta` 之后，会话就可以与 pi-web 自身对话。试试：

- “添加一个新加坡时间凌晨 2 点的计划，用来总结我的收件箱”
- “列出我的 pi-web 计划”
- “暂停收件箱计划”
- “把这个记到笔记里”
- “把 pi-web 切换到深色模式 / 关闭自动标题”
- “把这个会话重命名为‘收件箱分诊’”
- “在 ~/blog 中启动一个会话，并让它起草本周的文章”
- “把 ~/work/api 添加为项目”

内置的 **/skill:pi-web** 技能通过 pi-web 自己的 API 来完成这些操作，因此结果与在浏览器中操作相同。它创建的计划是真正的 pi-web 计划（就是你在 `/schedules` 中编辑的那些）。每次触发都会启动一个**新**会话，因此指令必须能够独立成立——“总结 ~/inbox 中的未读邮件”可行；“继续我们之前在做的事”则不行。

计划仅在 pi-web 运行时才会执行。

---

> 💡 **提示：** 从简单开始。只需写几行关于你是谁，以及你希望助理如何表现的内容。随着你不断了解什么有效，再逐步迭代。
