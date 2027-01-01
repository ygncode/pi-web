# pi-web 入门

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · **中文** · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web 是 [pi](https://pi.dev) 的网页界面，pi 是一个开源的编程智能体。pi-web 和 pi 运行在同一台电脑上，在浏览器中显示你的 pi 会话。你可以在这台电脑或手机上查看会话、继续会话，也可以新建会话。

[![在 pi-web 中发送一条消息，回答的各个步骤在右侧面板中逐一出现](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## 安装

你需要先安装 [pi](https://pi.dev)，然后在终端中运行：

```bash
pi install npm:@ygncode/pi-web@beta
```

这条命令会下载并启动 pi-web，之后每次你登录电脑时，它都会自动启动。**如果你用的是 npm 12，**请启动 pi 并输入一次 `/pi-web install`。可以用 `npm -v` 查看版本。[原因](install.md#with-npm-12) pi-web 支持 macOS、Linux 和 Windows。[其他安装方式](install.md)

## 打开 pi-web

- **在同一台电脑上：**访问 `http://127.0.0.1:31415`，或在 pi 中输入 `/web`，打开你当前所在的会话。如果 pi-web 要求输入令牌，在 pi 中输入 `/pi-web token` 即可查看。
- **在手机上：**将两台设备都连接到 [Tailscale](https://tailscale.com)，在 pi 中输入 `/remote`，然后扫描二维码。[在手机上使用 pi](phone.md)

还没有会话？pi-web 会让你选择一个项目文件夹，并在那里开始你的第一个会话。你在终端中开始的会话已经在列表里了。

## pi-web 能做什么

| 你想… | 阅读 |
|---|---|
| 在沙发上或火车上工作 | [在手机上使用 pi](phone.md) |
| 发送消息、图片和命令，或在 pi 工作时调整方向 | [与 pi 对话](chat.md) |
| 逐步查看 pi 做了什么 | [跟进工作进展](follow-work.md) |
| 在提交前检查代码，或让 pi 讲解代码 | [审查改动](review-changes.md) |
| 阅读和编辑项目中的文件 | [“文件”标签页](follow-work.md#look-through-the-files-of-a-project) |
| 查看 pi 正在构建的应用 | [预览运行中的应用](preview.md) |
| 自己输入命令 | [使用终端](browser-terminal.md) |
| 查找、派生、归档或下载会话 | [管理会话](sessions.md) |
| 每天早上运行一条提示词 | [计划任务](schedules.md) |
| 在一个页面上使用多台电脑上的 pi | [多台机器](machines.md) |
| 让一个会话启动并检查其他会话 | [用一个会话管理其他会话](manage-sessions.md) |
| 在终端和浏览器之间来回切换 | [终端与浏览器](terminal.md) |
| 拥有一个不只会写代码的助理 | [个人助理](personal-assistant.md) |
| 选择模型，或给 pi 更多工具 | [模型与 MCP 服务器](models-and-mcp.md) |
| 把界面调成你喜欢的样子 | [主题、字体与语言](customize.md) |
| 让 pi 替你控制 pi-web | [pi-web-ctl](pi-web-ctl.md) |

## 须知

- **这些指南中的部分图片来自早期版本。**图中的**计划任务**仍显示在页面顶部，现在它已移到会话菜单（**⋯**）中。此外，还新增了一个[终端](browser-terminal.md)按钮。
- **pi-web 处于 beta 阶段。**功能会有变动，有时也会出问题。如果遇到问题，请先查看[故障排除](troubleshooting.md)。
- **这是一个社区项目。**它不是由 pi 的开发者制作的。
- **任何能打开你的 pi-web 的人，都能在你的电脑上运行命令，**因为 pi 可以运行命令。在分享地址之前，请先阅读[安全](security.md)。
- **可能会有一只猫挡住页面。**它会在 25 分钟后提醒你休息，并在 23:00 提醒你睡觉。你可以在**设置 → 猫咪守门员**中更改时间或将其关闭。

## 支持本项目

pi-web 免费且开源。你可以[在 GitHub 上点个 star](https://github.com/ygncode/pi-web)、[提供赞助](https://github.com/sponsors/setkyar)或[请作者喝杯咖啡](https://buymeacoffee.com/setkyar)来支持它。如有问题，欢迎到 [Telegram 群组](https://t.me/+NJvFOTTa0wNjNTc9)提问。
