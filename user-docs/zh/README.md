# pi-web 快速上手

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · **中文** · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web 是开源编程代理 [pi](https://pi.dev) 的网页界面。它和 pi 一起运行在你的电脑上，在浏览器里显示你的 pi 会话。无论是在这台电脑上还是在手机上，你都可以查看会话、接着聊，也可以开始新会话。

[![在 pi-web 中发送一条消息，回答的各个步骤依次出现在右侧面板中](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## 安装

**还没有 pi？** [一行命令即可安装 pi 和 pi-web](install.md)。如果你已经有 [pi](https://pi.dev)，在终端里运行：

```bash
pi install npm:@ygncode/pi-web@beta
```

这条命令会下载并启动 pi-web，以后每次你登录时它都会自动启动。**如果用的是 npm 12，** 请启动 pi 并输入一次 `/pi-web install`。可以用 `npm -v` 查看版本。[原因](install.md#with-npm-12) 它支持 macOS、Linux 和 Windows。[其他安装方式](install.md)

## 打开 pi-web

- **在同一台电脑上：** 访问 `http://127.0.0.1:31415`，或者在 pi 里输入 `/web`，打开你当前所在的会话。如果 pi-web 要求输入令牌，在 pi 里输入 `/pi-web token` 就能看到。
- **在手机上：** 把两台设备都连接到 [Tailscale](https://tailscale.com)，在 pi 里输入 `/remote`，然后扫描二维码。[在手机上使用 pi](phone.md)

还没有会话？pi-web 会让你选一个项目文件夹，并在那里开始你的第一个会话。你在终端里开始过的会话已经列出来了。

## 你可以用 pi-web 做什么

| 你想要…… | 阅读 |
|---|---|
| 窝在沙发上或坐在火车上干活 | [在手机上使用 pi](phone.md) |
| 发送消息、图片和命令，或者在 pi 工作时让它改变方向 | [与 pi 对话](chat.md) |
| 一步步查看 pi 做了什么 | [跟进工作进展](follow-work.md) |
| 在提交前检查代码，或者让 pi 解释代码 | [审查改动](review-changes.md) |
| 阅读和编辑项目里的文件 | [文件标签页](follow-work.md#look-through-the-files-of-a-project) |
| 看看 pi 正在构建的应用 | [预览运行中的应用](preview.md) |
| 自己输入命令 | [使用终端](browser-terminal.md) |
| 查找、派生、归档或下载会话 | [管理会话](sessions.md) |
| 每天早上运行一条提示词 | [计划任务](schedules.md) |
| 在一个页面上使用多台电脑上的 pi | [多台机器](machines.md) |
| 让一个会话启动并检查其他会话 | [用一个会话管理其他会话](manage-sessions.md) |
| 在终端和浏览器之间来回切换 | [终端与浏览器](terminal.md) |
| 拥有一个不只会写代码的助理 | [个人助理](personal-assistant.md) |
| 选择模型，或者给 pi 添加更多工具 | [模型与 MCP](models-and-mcp.md) |
| 把它调成你喜欢的样子 | [主题与字体](customize.md) |
| 让 pi 替你操控 pi-web | [pi-web-ctl](pi-web-ctl.md) |

## 需要了解的事

- **pi-web 还在测试阶段。** 功能会变，有时也会出问题。如果遇到问题，请先看[故障排除](troubleshooting.md)。
- **这是一个社区项目。** 它并非由 pi 的开发者制作。
- **任何能打开你的 pi-web 的人，都能在你的电脑上运行命令，** 因为 pi 可以运行命令。在把地址分享给别人之前，请先阅读[安全](security.md)。
- **可能会有一只猫挡住页面。** 它会在 25 分钟后提醒你休息，并在 23:00 催你睡觉。你可以在 **设置 → 猫咪守门员** 中修改时间或将它关闭。

## 支持这个项目

pi-web 是免费的开源软件。你可以[在 GitHub 上点个 star](https://github.com/ygncode/pi-web)、[赞助项目](https://github.com/sponsors/setkyar)或者[请作者喝杯咖啡](https://buymeacoffee.com/setkyar)来支持它。有问题欢迎到 [Telegram 群组](https://t.me/+NJvFOTTa0wNjNTc9)里提问。
