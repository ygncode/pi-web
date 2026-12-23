<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **中文** · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

---
<div align="center">

通过 [pi](https://pi.dev) 编码代理，用你的手机、平板或笔记本电脑驱动它——无论在你的网络内的任何地方，还是通过 Tailscale 远程访问。

它是一个完整的 PWA，因此你可以将其安装并在任何设备上像原生应用一样使用。把它看作你自己的个人 AI 工作空间——类似 Claude 的 Cowork，但可以使用不同的模型——跨模型聊天、用手机写代码，或将其变成常驻在你机器上的[个人助理](user-docs/en/personal-assistant.md)。

让它成为你的专属：切换主题和字体，并使用你自己的语言——pi-web 内置多种语言，你也可以添加自己的语言。更多功能正在开发中，但它不会变得臃肿：任何你不需要的功能都可以在设置中关闭。

</div>

> [!WARNING]
> pi-web 目前处于 **beta** 阶段。事情会发生变化，也可能出现故障！

> [!TIP]
> 刚来这里？**[阅读用户指南 →](user-docs/en/README.md)**，全面了解功能、安装步骤和技巧。([其他语言 →](../README.md))

## 截图

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>桌面端</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>移动端</em>
</div>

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

- **pi** 在工作时将会话 JSONL 写入 `~/.pi/agent/sessions/`。
- **pi-web** 是一个 Go 服务器，读取这些文件，在浏览器中渲染它们，并通过 SSE 实时流式推送更新。
- **pi --mode rpc** 工作进程处理浏览器发起的聊天——每个会话一个，闲置 10 分钟后被回收。
- **fsnotify** 监听会话目录，使浏览器在新输出产生后的几毫秒内重新加载。
- **Tailscale Serve** 将 localhost 服务器发布为你 tailnet 上的一个 HTTPS 端点。

## 安装

```bash
pi install npm:@ygncode/pi-web@beta
```

就这样——它会下载匹配的二进制文件，设置开机自启动，并注册 `/web`、`/pi-web`、`/remote` 和 `/refresh` 命令。

安装完成后，在浏览器中打开 `http://127.0.0.1:31415`。在 pi 中，使用 `/web` 可在浏览器中立即打开当前会话。如果你的机器上运行着 Tailscale，pi-web 会自动在你的 tailnet 上发布一个 HTTPS 端点——在 pi 中使用 `/remote` 可为 tailnet 上的任何设备获取二维码和 URL。

> **macOS 远程访问：** 以交互方式安装并打开 Tailscale，批准管理员提示，然后登录。接着运行 `/pi-web restart`，再运行 `/remote`。

有关手动安装、二进制下载或从源码构建，请参阅 [user-docs/install.md](user-docs/en/install.md)。

## Pi 集成

执行 `pi install npm:@ygncode/pi-web@beta` 后，你会获得：

| 命令 | 作用 |
|---------|--------------|
| `/web` | 在浏览器中打开当前会话（支持 SSH 感知：跳过浏览器并仅显示 URL） |
| `/pi-web` | 显示状态、版本，启动/停止/重启服务器，或进行更新 |
| `/remote` | 显示通过 Tailscale 进行远程访问的二维码和 URL |
| `/refresh` | 将从远程浏览器写入的新消息拉回终端会话 |

会话**自动命名**内置于 pi-web 中，并在 `/settings` 页面进行配置。它**默认开启**，会自动为会话命名。你可以选择：

- **何时命名**——每个会话一次，或在每条新消息时命名（默认）。
- **命名模型**——默认使用免费、即时的**内置词法启发式（无 AI）**，或选择一个模型（例如小型/快速的模型）以获得更智能、由模型编写的命名。

该包还会将 pi-web 二进制文件安装到 `~/.pi/agent/bin/pi-web`，并在登录时设置开机自启动。

## 登录时自启动

`pi install npm:@ygncode/pi-web@beta` 命令会自动完成以下设置：

| 操作系统 | 机制 |
|----|-----------|
| macOS | 位于 `~/Library/LaunchAgents/com.pi-web.plist` 的 launchd plist |
| Linux | 位于 `~/.config/systemd/user/pi-web.service` 的 systemd 用户服务 |
| Windows | `HKCU` Run-key 条目，启动 `~/.config/pi-web/` 中的隐藏启动器 |

要为远程访问设置令牌，请创建 `~/.config/pi-web/env`：

```
PI_WEB_TOKEN=your-token-here
```

更多详情（手动设置、自定义端口、非回环绑定），请参阅 [user-docs/install.md](user-docs/en/install.md)。

## 开发

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### 运行你自己的构建

要在发布前使用最新代码，可将此检出的构建作为你的主 pi-web 运行：

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

它使用与正常安装相同的服务、端口、令牌和数据，因此你的 Tailscale URL 会继续有效。版本会显示为开发构建（例如 `v0.0.1-beta.40-3-gabc1234`），应用内更新程序不会干预开发构建。第一次 `make dev-install` 会将发布版二进制文件保留为 `~/.pi/agent/bin/pi-web.release`。之后运行 `pi install npm:@ygncode/pi-web@beta`（或 `/pi-web update`）会恢复发布版二进制文件；再次运行 `make dev-install` 可切换回你的构建。
