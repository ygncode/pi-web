# 开始使用 pi-web

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · **中文** · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web 是 [pi](https://pi.dev)（开源编码智能体）的网页界面。它运行在你的电脑上，与 pi 并排工作，并在浏览器中显示你的 pi 会话。你可以阅读会话、继续会话或新建会话，无论是在这台电脑上，还是在手机上。

[![在 pi-web 中发送一条消息，回答的各个步骤逐一出现在右侧的面板中](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## 安装

你需要先安装 [pi](https://pi.dev)。然后在终端中运行：

```bash
pi install npm:@ygncode/pi-web@beta
```

这会下载并启动 pi-web，之后每次登录时都会自动再次启动。**如果使用 npm 12，**请启动 pi 并输入一次 `/pi-web install`。可用 `npm -v` 查看版本。[原因](install.md#with-npm-12) 它支持 macOS、Linux 和 Windows。[其他安装方式](install.md)

## 打开 pi-web

- **在同一台电脑上：** 访问 `http://127.0.0.1:31415`，或在 pi 中输入 `/web`，打开你当前所在的会话。如果 pi-web 要求输入令牌，可以在 pi 中输入 `/pi-web token` 查看。
- **在手机上：** 让两台设备都连接到 [Tailscale](https://tailscale.com)，在 pi 中输入 `/remote` 并扫描二维码。[在手机上使用 pi](phone.md)

还没有会话？pi-web 会让你选择一个项目文件夹，并在那里开始你的第一个会话。你在终端中开始的会话已经列在其中。

## 你可以用 pi-web 做什么

| 你想要… | 阅读 |
|---|---|
| 在沙发上或火车上工作 | [在手机上使用 pi](phone.md) |
| 发送消息、图片和命令，或在 pi 工作时改变方向 | [与 pi 对话](chat.md) |
| 一步一步查看 pi 做了什么 | [跟进工作进展](follow-work.md) |
| 在代码提交之前检查代码 | [审查更改](review-changes.md) |
| 查找、派生、归档或下载会话 | [管理会话](sessions.md) |
| 每天早上运行一条提示词 | [计划任务](schedules.md) |
| 在同一个页面上使用多台电脑上的 pi | [多台机器](machines.md) |
| 让一个会话启动并检查其他会话 | [用一个会话管理其他会话](manage-sessions.md) |
| 在终端和浏览器之间来回切换 | [终端与浏览器](terminal.md) |
| 拥有一个不只会写代码的助理 | [个人助理](personal-assistant.md) |
| 选择模型，或给 pi 更多工具 | [模型与 MCP](models-and-mcp.md) |
| 让它变成你喜欢的样子 | [主题、字体和语言](customize.md) |
| 让 pi 替你控制 pi-web | [pi-web-ctl](pi-web-ctl.md) |

## 须知

- **pi-web 处于测试阶段（beta）。** 功能会变化，有时也会出问题。如果某些功能不能用，请先看[故障排除](troubleshooting.md)。
- **这是一个社区项目。** 它不是由 pi 的开发者制作的。
- **任何能打开你的 pi-web 的人，都可以在你的电脑上运行命令，**因为 pi 可以。分享地址之前，请先阅读[安全](security.md)。
- **一只猫可能会盖住页面。** 它会在 25 分钟后让你休息，并在 23:00 让你睡觉。你可以在 **设置 → 猫咪守门员** 中修改时间或将其关闭。

## 支持这个项目

pi-web 是免费的开源项目。你可以通过 [GitHub 上的星标](https://github.com/ygncode/pi-web)、[赞助](https://github.com/sponsors/setkyar)或[请我们喝咖啡](https://buymeacoffee.com/setkyar)来帮助我们。欢迎在 [Telegram 群组](https://t.me/+NJvFOTTa0wNjNTc9)中提问。
