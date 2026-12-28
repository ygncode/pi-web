<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **中文** · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web 是开源编程代理 [pi](https://pi.dev) 的 Web 界面。它与 pi 一起运行在你的电脑上。你可以在浏览器、手机或其他电脑上阅读、继续或启动你的 pi 会话。

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[官网](https://ygncode.github.io/pi-web/)** · **[文档](https://ygncode.github.io/pi-web/guide)** · **[Telegram 群组](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web 目前处于 **beta** 阶段。功能可能会发生变化，有时也可能会出现故障。

## 安装

你需要先安装 [pi](https://pi.dev)。然后运行：

```bash
pi install npm:@ygncode/pi-web@beta
```

pi-web 会立即启动，并在每次登录时自动启动。**如果使用 npm 12，**请启动 pi 并运行一次 `/pi-web install`。可使用 `npm -v` 检查版本。[原因](../en/install.md#with-npm-12)

打开 `http://127.0.0.1:31415`，或在 pi 中输入 `/web`。支持 macOS、Linux 和 Windows。[其他安装方式](../en/install.md)

**在手机上使用：**将两台设备都连接到 [Tailscale](https://tailscale.com)，在 pi 中输入 `/remote` 并扫描二维码。[分步指南](../en/phone.md)

> [!CAUTION]
> 任何能够打开你的 pi-web 的人都可以直接在你的电脑上运行命令。默认情况下，仅本机可以访问。在更改此设置之前，请先[阅读安全说明](../en/security.md)。

## 功能特性

- **[优先展示结果。](../en/follow-work.md)** 代理的每次运行任务都浓缩为一行。展开即可查看每一条命令、编辑和思考过程。
- **[支持手机端。](../en/phone.md)** 添加到主屏幕，在 pi 完成任务时接收通知。
- **[随时调整方向。](../en/chat.md)** 在 pi 工作时将下一条消息加入队列或实时引导。支持添加图片、文件和命令。
- **[代码审查。](../en/review-changes.md)** 在 diff 的具体行上发表评论，将审查意见发送给 pi，然后提交并创建 Pull Request。
- **[连接多台电脑。](../en/machines.md)** 在同一个侧边栏中查看你所有设备上的会话。
- **[让一个会话管理其他会话。](../en/manage-sessions.md)** 交给它多个任务，它会为每个任务启动一个会话，检查工作进度并向你汇报。
- **[定时运行。](../en/schedules.md)** 每天早上定时发送提示词，或使用 cron 表达式调度。
- **[与终端共享会话。](../en/terminal.md)** 在一端启动，在另一端无缝继续。
- **[接受 pi 的指令。](../en/pi-web-ctl.md)** “在 ~/blog 启动一个会话”、“切换到深色模式”：直接开口即可。
- **[自定义外观。](../en/customize.md)** 支持自定义主题、字体以及 14 种语言。

## 截图

| 审查变更 | 在同一个侧边栏查看所有设备 |
|---|---|
| ![并排显示的两个已更改文件，其中一行带有评论](../assets/media/diff-dark.webp) | ![同一个侧边栏中显示的两台设备的项目](../assets/media/machines-dark.webp) |
| **定时任务** | **pi 生成的文件** |
| ![三个定时任务及其下次运行时间](../assets/media/schedules-light.webp) | ![pi 生成的 HTML 页面预览](../assets/media/artifacts-light.webp) |

![手机上的 pi-web：聊天界面、运行步骤以及项目列表](../assets/pi-web-mobile-screenshot.png)

## pi 中的命令

| 命令 | 作用 |
|---|---|
| `/web` | 在浏览器中打开当前会话 |
| `/remote` | 显示二维码以便在手机上打开 |
| `/pi-web` | 显示运行状态。`/pi-web help` 列出所有子命令：start、stop、restart、install、update、uninstall、token 等 |
| `/refresh` | 将浏览器中的消息加载到终端会话中 |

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

- **pi** 会将每个会话写入 `~/.pi/agent/sessions/` 目录下的文件中。pi-web 读取相同的文件，因此终端和浏览器中显示的是完全一致的会话。
- 对于你在浏览器中进行聊天的每个会话，pi-web 都会启动一个 **`pi --mode rpc`** 进程。空闲进程会在 10 分钟后自动结束。
- **Tailscale Serve** 为 pi-web 提供一个仅你自己的设备可以访问的 HTTPS 地址。

[架构说明](../../docs/architecture/README.md) · [配置指南](../en/configuration.md)

## 帮助

请先查阅[故障排除](../en/troubleshooting.md)。你也可以在 [Telegram 群组](https://t.me/+NJvFOTTa0wNjNTc9)中提问，或[提交 Issue](https://github.com/ygncode/pi-web/issues)。

如果 pi-web 对你有帮助，点个 Star 可以让更多人发现它，而[赞助](https://github.com/sponsors/setkyar)或[请我喝杯咖啡](https://buymeacoffee.com/setkyar)则能帮助项目持续发展。

## 开发

pi-web 仍处于早期阶段。在编写代码之前，请先[提交 Issue](../../CONTRIBUTING.md)。

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### 运行你自己的构建版本

如果想在正式发布前使用最新代码，可以将当前检出版本的构建结果作为你的主 pi-web 运行：

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

它会沿用正常安装的服务、端口、令牌和数据，因此你的 Tailscale URL 会继续正常工作。版本号会显示为开发构建版本（例如 `v0.0.1-beta.40-3-gabc1234`），且应用内更新程序不会覆盖开发构建版本。首次运行 `make dev-install` 时，正式版二进制文件会被保留为 `~/.pi/agent/bin/pi-web.release`。之后运行 `pi install npm:@ygncode/pi-web@beta`（或 `/pi-web update`）会恢复为正式版二进制文件；再次运行 `make dev-install` 即可切回你自己的构建版本。

## 许可证

[MIT](../../LICENSE)。pi-web 是一个社区项目，与 pi 官方无隶属关系。
