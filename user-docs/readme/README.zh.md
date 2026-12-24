<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **中文** · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

<div align="center">

在手机上、平板上或笔记本电脑上驾驭你的 [pi](https://pi.dev) 编程智能体——无论身处网络中的哪个位置，还是通过 Tailscale 远程连接。

它是一个完整的 PWA，因此你可以安装它，并在任何设备上像原生应用一样使用。可以把它当作你自己的个人 AI 工作区——类似 Claude 的 Cowork，但支持不同的模型——跨模型聊天、用手机写代码，或者把它变成一台驻留在你机器上的[个人助理](user-docs/en/personal-assistant.md)。

让它为你所用：切换主题和字体，用你自己的语言使用它——pi-web 内置多种语言，你也可以添加自己的语言。更多功能即将到来，但它不会变得臃肿：任何你不需要的功能都可以在设置中关闭。

</div>

> [!WARNING]
> pi-web 目前处于 **beta** 阶段。功能会变动，也可能出现问题！

> [!TIP]
> 新用户？**[阅读用户指南 →](user-docs/en/README.md)** 了解完整的功能介绍、安装步骤和技巧。（[其他语言 →](../README.md)）

## 截图

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>桌面端</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>移动端</em>
</div>

## 整体架构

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

- **pi** 在运行时会把对话 JSONL 写入 `~/.pi/agent/sessions/`。
- **pi-web** 是一个 Go 服务器，它读取这些文件、在浏览器中渲染它们，并通过 SSE 流式推送实时更新。
- **pi --mode rpc** worker 负责处理浏览器发起的聊天——每个会话一个，空闲 10 分钟后回收。
- **fsnotify** 监视 sessions 目录，因此浏览器会在新输出产生后的几毫秒内重新加载。
- **Tailscale Serve** 将 localhost 服务器发布为 tailnet 上的 HTTPS 端点。

## 安装

```bash
pi install npm:@ygncode/pi-web@beta
```

这样就完成了——它会下载匹配的二进制文件、设置自启动，并注册 `/web`、`/pi-web`、`/remote` 和 `/refresh` 命令。

安装完成后，在浏览器中打开 `http://127.0.0.1:31415`。在 pi 中可以使用 `/web` 立即在浏览器中打开当前会话。如果你的机器上正在运行 Tailscale，pi-web 会自动在你的 tailnet 上发布一个 HTTPS 端点——在 pi 中使用 `/remote` 获取 QR 码和 URL，供 tailnet 中的任意设备使用。

> **macOS 远程访问：** 以交互方式安装并打开 Tailscale，批准管理员授权提示，然后登录。接着运行 `/pi-web restart`，再运行 `/remote`。

如需手动安装、下载二进制文件或从源码构建，请参阅 [user-docs/install.md](user-docs/en/install.md)。

## Pi 集成

执行 `pi install npm:@ygncode/pi-web@beta` 后，你将获得：

| Command | What it does |
|---------|--------------|
| `/web` | 在浏览器中打开当前会话（感知 SSH：跳过浏览器，仅显示 URL） |
| `/pi-web` | 显示状态、版本或二进制文件路径；启动/停止/重启服务器；显示或设置访问令牌；更新（`/pi-web help` 列出子命令） |
| `/remote` | 显示用于通过 Tailscale 远程访问的 QR 码和 URL |
| `/refresh` | 将远程浏览器写入的新消息拉回终端会话 |

会话**自动标题**功能内置于 pi-web 本身，并在 `/settings` 页面配置。它**默认开启**，会自动为会话命名。你可以选择：

- **何时生成标题** —— 每个会话一次，或每条新消息都生成（默认）。
- **标题模型** —— 默认使用免费的、即时的**内置词语启发式规则（无 AI）**，也可以选择一个模型（例如一个小的/快的模型）来生成更聪明、由模型撰写的标题。

该包还会把 pi-web 二进制文件安装到 `~/.pi/agent/bin/pi-web`，并设置登录时自启动。

## 登录时自动启动

`pi install npm:@ygncode/pi-web@beta` 命令会自动完成这项设置：

| OS | Mechanism |
|----|-----------|
| macOS | 位于 `~/Library/LaunchAgents/com.pi-web.plist` 的 launchd plist |
| Linux | 位于 `~/.config/systemd/user/pi-web.service` 的 systemd 用户服务 |
| Windows | `HKCU` Run 键条目，启动 `~/.config/pi-web/` 中的隐藏启动器 |

要为远程访问设置令牌，请创建 `~/.config/pi-web/env`：

```
PI_WEB_TOKEN=your-token-here
```

更多细节（手动设置、自定义端口、非回环绑定）请参阅 [user-docs/install.md](user-docs/en/install.md)。

## 开发

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### 运行你自己的构建

要在代码正式发布前使用最新代码，可以把本检出目录的构建作为你的主要 pi-web 使用：

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

它使用与常规安装相同的服务、端口、令牌和数据，因此你的 Tailscale URL 会继续有效。版本会显示为开发构建（例如 `v0.0.1-beta.40-3-gabc1234`），并且应用内更新器不会改动开发构建。第一次执行 `make dev-install` 时，会把发布版二进制文件保留为 `~/.pi/agent/bin/pi-web.release`。之后执行 `pi install npm:@ygncode/pi-web@beta`（或 `/pi-web update`）会重新放回发布版二进制文件；再次运行 `make dev-install` 即可切换回你的构建。
