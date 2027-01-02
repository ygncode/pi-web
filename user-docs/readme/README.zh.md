<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **中文** · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web 是开源编程智能体 [pi](https://pi.dev) 的 Web 界面。它运行在你的电脑上，与 pi 并肩工作。你可以在浏览器、手机或另一台电脑上阅读、继续和新建 pi 会话。

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[网站](https://ygncode.github.io/pi-web/)** · **[文档](https://ygncode.github.io/pi-web/guide)** · **[Telegram 群组](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web 目前处于 **beta** 阶段。功能会有变动，有时也会出问题。

## 安装

在 macOS 和 Linux 上，打开终端运行：

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

在 Windows 上，打开 PowerShell 运行：

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

如果尚未安装 [pi](https://pi.dev)，安装脚本会询问是否安装。安装后 pi-web 随即启动，以后每次登录时也会自动启动。

如果你已经有 pi，运行 `pi install npm:@ygncode/pi-web@beta` 效果相同。**如果使用 npm 12，** 之后还需启动 pi 并输入一次 `/pi-web install`。可用 `npm -v` 查看版本。[原因](../en/install.md#with-npm-12)

打开 `http://127.0.0.1:31415`，或在 pi 中输入 `/web`。支持 macOS、Linux 和 Windows。[其他安装方式](../en/install.md)

**在手机上使用：** 将两台设备都接入 [Tailscale](https://tailscale.com)，在 pi 中输入 `/remote`，然后扫码。[分步说明](../en/phone.md)

> [!CAUTION]
> 任何能打开你的 pi-web 的人，都可以在你的电脑上运行命令。默认情况下，只有这台电脑本身可以访问。在更改此设置之前，请先[阅读安全说明](../en/security.md)。

## 功能

- **[优先展示回答。](../en/follow-work.md)** 智能体的每一轮工作折叠为一行。展开即可查看每条命令、每处修改和每段思考。
- **[手机上也好用。](../en/phone.md)** 添加到主屏幕后，任意一台机器上的 pi 完成工作时，你都会收到通知。
- **[随时调整方向。](../en/chat.md)** 在 pi 工作时，可以将下一条消息排入队列，或直接引导它。还能添加图片和文件，或用 `!` 运行命令。
- **[审查代码。](../en/review-changes.md)** 逐个文件阅读 diff，并让模型加以解释。对代码行添加评论，把审查意见发给 pi，然后提交并创建 pull request。项目中的其他文件可以[在聊天旁边](../en/follow-work.md#look-through-the-files-of-a-project)阅读。
- **[内置终端。](../en/browser-terminal.md)** 在会话所在的文件夹中打开 shell，手机上也可以。
- **[预览你的应用。](../en/preview.md)** 从任意一台设备打开电脑上运行的开发服务器。
- **[连接你的多台电脑。](../en/machines.md)** 所有机器上的会话集中在一个侧边栏中。
- **[让一个会话管理其他会话。](../en/manage-sessions.md)** 交给它多项任务，它会为每项任务新建一个会话，检查结果并向你汇报。
- **[定时运行。](../en/schedules.md)** 每天早上发送提示词，或按 cron 表达式执行。
- **[与终端共享会话。](../en/terminal.md)** 在一端开始，在另一端继续。
- **[听从 pi 的指令。](../en/pi-web-ctl.md)** “在 ~/blog 里开一个会话”“切换到深色模式”：开口就行。
- **[外观随你喜欢。](../en/customize.md)** 支持自定义主题、字体，以及 14 种语言。

## 截图

| 所有机器集中在一个侧边栏 | pi 生成的文件 |
|---|---|
| ![The projects of two machines in one sidebar](../assets/media/machines-dark.webp) | ![The preview of an HTML page that pi made](../assets/media/artifacts-light.webp) |

![Three schedules with their next run](../assets/media/schedules-light.webp)

![pi-web on a phone: a chat, the steps of a run, and the list of projects](../assets/pi-web-mobile-screenshot.png)

## pi 中的命令

| 命令 | 作用 |
|---|---|
| `/web` | 在浏览器中打开当前会话 |
| `/remote` | 显示一个码，扫码即可在手机上打开 |
| `/pi-web` | 显示状态。`/pi-web help` 会列出子命令：start、stop、restart、install、update、uninstall、token 等 |
| `/refresh` | 将浏览器中的消息载入终端会话 |

## 工作原理

```
 pi (terminal)                 Browser (phone / tablet / laptop)
      │                                │
      │  writes JSONL                  │  HTTP + SSE
      ▼                                ▼
 ~/.pi/agent/sessions/  ←───  pi-web (Go HTTP server)
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
              pi --mode rpc      fsnotify         tailscale serve
            (per‑session       (live reload)      (remote HTTPS
             chat worker)                           via MagicDNS)
```

- **pi** 将每个会话写入 `~/.pi/agent/sessions/` 中的一个文件。pi-web 读取的是同一批文件，因此终端和浏览器显示的是相同的会话。
- 对于你在浏览器中聊天的每个会话，pi-web 都会启动一个 **`pi --mode rpc`** 进程。进程空闲 10 分钟后结束。
- **Tailscale Serve** 为 pi-web 提供一个只有你自己的设备才能打开的 HTTPS 地址。

[架构](../../docs/architecture/README.md) · [配置](../en/configuration.md)

## 帮助

请先查看[故障排查](../en/troubleshooting.md)。也可以在 [Telegram 群组](https://t.me/+NJvFOTTa0wNjNTc9)中提问，或[提交 issue](https://github.com/ygncode/pi-web/issues)。

如果 pi-web 对你有用，点个 star 能帮助更多人发现它，[赞助](https://github.com/sponsors/setkyar)或[请喝杯咖啡](https://buymeacoffee.com/setkyar)则能帮助项目持续下去。

## 开发

pi-web 尚处于早期阶段。动手写代码之前，请先[提交 issue](../../CONTRIBUTING.md)。

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### 运行你自己的构建版本

如果想在正式发布前使用最新代码，可以将当前检出代码的构建版本作为日常使用的 pi-web 运行：

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

它与常规安装使用相同的服务、端口、令牌和数据，因此你的 Tailscale URL 依然可用。版本号会显示为开发构建（例如 `v0.0.1-beta.40-3-gabc1234`），应用内更新器不会改动开发构建。首次执行 `make dev-install` 时，发布版二进制文件会保留为 `~/.pi/agent/bin/pi-web.release`。之后如果运行 `pi install npm:@ygncode/pi-web@beta`（或 `/pi-web update`），会换回发布版二进制文件；再次运行 `make dev-install` 即可切回你自己的构建版本。

## 许可证

[MIT](../../LICENSE)。pi-web 是一个社区项目，与 pi 没有隶属关系。
