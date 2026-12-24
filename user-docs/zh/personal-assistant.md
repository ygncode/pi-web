# pi-web 作为您的个人助手

pi-web 不只是用来写代码的——您可以把它变成一个运行在您电脑上的**个人 AI 助手**，就像拥有自己的 OpenClaw 或 Hermes。

## 工作原理

您在电脑上创建一个专用文件夹——这就是您的助手的家。在里面放一个 `APPEND_SYSTEM.md` 文件，定义您的助手是谁、知道什么以及如何表现。pi-web 为您提供漂亮的聊天界面，让您可以从任何设备与它对话。

## 分步指南

### 1. 创建您的助手文件夹

在电脑上选一个文件夹。例如：

```
~/my-assistant/
```

### 2. 定义您的助手

在该文件夹中创建一个 `APPEND_SYSTEM.md` 文件。您在这里告诉 pi 您的助手是谁：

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

pi 会自动将其追加到每次对话的系统提示词中，因此您的助手始终知道您是谁以及如何帮助您。

### 3. 在该文件夹中开始会话

在 pi-web 中，创建一个指向 `~/my-assistant/`（或您起的其他名称）的新会话。就这样——您正在与您的个人助手对话了。

### 4. 随时随地使用

在手机、平板或笔记本电脑上将 pi-web 安装为 PWA。您的助手随时都在——任何时间，任何问题，尽管问。

## 助手创意

| 角色 | 在 APPEND_SYSTEM.md 中放什么 |
|---|---|
| 🧠 **生活教练** | 您的目标、正在培养的习惯、日记提示 |
| 🏠 **家庭管家** | 购物清单格式、家庭成员偏好、膳食计划 |
| 💼 **工作伙伴** | 您的角色、当前项目、会议记录格式、公司背景 |
| 📚 **学习搭档** | 您正在学什么、偏好的讲解风格、测验模式 |
| ✍️ **写作助手** | 您的写作风格、语气偏好、常用格式 |

## 添加更多上下文

您可以在助手文件夹中放任何能让 pi 更有用的东西：

- `notes/` — 助手可以读取的参考文件
- `context.md` — 关于您生活或工作的背景信息
- `projects.md` — 当前项目及其状态

pi 可以读取该文件夹中的文件，因此您提供的上下文越多，它就越好用。

## 让 pi-web 帮您做事

执行 `pi install npm:@ygncode/pi-web@beta` 之后，会话就可以与 pi-web 本身对话了。
试试：

- “添加一个计划任务，在新加坡时间凌晨 2 点总结我的收件箱”
- “列出我的 pi-web 计划任务”
- “暂停收件箱计划任务”
- “把这个记到笔记里”
- “把 pi-web 切换到深色模式 / 关闭自动标题”
- “给我做一个看起来像 Solarized 的 pi-web 主题并切换过去”
- “把这个会话重命名为‘收件箱分类’”
- “在 ~/blog 中开始一个会话，让它起草本周的文章”
- “把 ~/work/api 添加为项目”

内置的 **/skill:pi-web** 技能通过 pi-web 自身的 API 完成这些操作，因此
结果与您在浏览器中操作完全相同。它创建的计划任务是
真正的 pi-web 计划任务（与您在 `/schedules` 中编辑的是同一批）。每次触发都会启动一个**新**
会话，因此指令必须能够独立理解——“总结
~/inbox 中的未读邮件”可行；“继续我们刚才做的事”则不行。

计划任务仅在 pi-web 运行时执行。

---

> 💡 **提示：** 从简单开始。只需几行说明您是谁以及希望助手如何表现。随着时间推移，根据实际效果不断迭代改进。
