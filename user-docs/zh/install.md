# 安装与使用

## 功能特性

### 远程控制

- 在浏览器中用文本或图片附件继续任意会话
- 直接从 Web UI 针对任意项目路径启动全新会话
- 在浏览器内按会话切换模型与思考级别
- 每个会话的 worker 状态（空闲 / 运行中 / 出错），崩溃时自动恢复
- 多个会话并行运行 —— 在一个会话里启动任务，同时观看另一个会话的实时流
- 使用 `PI_WEB_TOKEN` 安全暴露到局域网 —— 任何显式的非回环地址绑定默认都需要它

### 阅读会话

- 跨项目浏览会话，支持过滤、搜索和完整分支导航
- pi 仍在运行时实时增量更新（通过 fsnotify；约毫秒级延迟）
- 跟随模式，用于跟踪活跃会话
- 指向单条消息的深度链接
- 将会话下载为 JSONL
- 将静态快照分享为秘密 GitHub Gist
- `/web`、`/remote`、`/refresh`、`/pi-web token` 和 `/pi-web set-token` 这几个 pi 扩展，用于打开会话、生成远程 QR 码、同步会话和管理令牌
- `/skill:pi-web`（`pi-web-ctl`），让会话能用自然语言驱动 pi-web：创建、重命名会话并发送消息，添加项目，以及管理定时任务、项目草稿本和设置

## 环境要求

- [Go](https://go.dev) 1.25+（仅在从源码构建时需要）
- `pi` 需位于你的 `PATH` 中，以便在浏览器中聊天/切换模型
- 可选：`gh`，用于分享
- Windows 上：pi 的 shell 工具需要 bash shell —— [Git for Windows](https://git-scm.com/download/win) 即可满足（参见 pi 的 Windows 文档）

## 安装

### Pi 包（推荐）

```bash
pi install npm:@ygncode/pi-web@beta
```

这一条命令会：
- 将 npm 包安装到 pi 的包目录下
- 运行包的 `postinstall` 脚本（`install.sh`，Windows 上是 `install.ps1`）
- 从 GitHub Releases 下载与你的包版本和平台匹配的 pi-web 二进制文件
- 将其安装到 `~/.pi/agent/bin/pi-web`（Windows 上是 `pi-web.exe`）
- 设置登录时自启动（macOS 上用 launchd，Linux 上用 systemd，Windows 上用 Run 注册表项启动器）
- 注册 `/web`、`/remote`、`/refresh`、`/pi-web token` 和 `/pi-web set-token` 这几个 pi 命令

会话自动命名内置于 pi-web（并非扩展功能），可在 `/settings` 页面配置。默认开启：pi-web 使用内置的免费词语启发式规则（不依赖 AI）自动命名会话，并在每条新消息到来时重新命名。你可以改为每个会话只命名一次，也可以选择一个模型来生成更智能的标题以替代该启发式规则。

在 Linux 上，自启动配置为用户级 systemd 服务，位于 `~/.config/systemd/user/pi-web.service`。安装程序会将其 `ExecStart` 改写为实际安装的二进制文件路径。如果运行时 Tailscale 可用，pi-web 会通过 Tailscale Serve HTTPS 发布本地服务器。如果用户级 systemd 不可用，请手动运行 `~/.pi/agent/bin/pi-web -o`。

如果只想为特定项目安装（通过 `.pi/settings.json` 与你的团队共享）：

```bash
pi install -l npm:@ygncode/pi-web@beta
```

然后重启 pi（或运行 `/reload`），并使用 `/web`、`/pi-web`、`/remote`、`/refresh`。用 `/pi-web token` 和 `/pi-web set-token` 管理你的访问令牌。

如果 npm 在重命名 `@ygncode/pi-web` 时因 `ENOTEMPTY` 中止，请删除 npm 残留的隐藏备份目录，然后重新安装 beta 通道：

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### 快速安装（无需构建工具）

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

该脚本会下载最新的 pi-web 二进制文件，将其安装到 `/usr/local/bin`（Windows 上是 `~/.pi/agent/bin`），并设置登录时自启动。无需 Go、Node 或 pi。

### 下载二进制文件

预构建的二进制文件附在每个 [GitHub Release](https://github.com/ygncode/pi-web/releases) 中。

```bash
# macOS (Apple Silicon)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-arm64
chmod +x pi-web

# macOS (Intel)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-amd64
chmod +x pi-web

# Linux (amd64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-amd64
chmod +x pi-web

# Linux (arm64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-arm64
chmod +x pi-web
```

```powershell
# Windows (x64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-amd64.exe

# Windows (ARM64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-arm64.exe
```

然后将其移动到你的 PATH 中：

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### 从源码构建

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

前端打包产物由 `web/assets_embed.go` 嵌入，因此 `go build` 需要
`web/dist` 先存在。`make build` 会按顺序完成这两步；如果你手动构建，
请在 `go build ./cmd/pi-web` 之前先运行
`npm --prefix web install && npm --prefix web run build`。

### 与已安装实例并行开发

让已安装的实例继续在端口 `31415` 上运行，然后以开发模式启动源码检出：

```bash
make dev
```

打开 `http://127.0.0.1:31416`。`make dev` 会设置内部环境变量 `PI_WEB_DEV=1`
来启用开发环境，使源码检出与已安装实例共享会话、设置和
SQLite 数据，同时保持独立的开发运行时锁和状态文件。正常安装以及手动启动的实例
不受影响，仍保留原有的单实例行为。

为避免重复执行自动任务，开发模式不会运行定时任务循环、聊天队列排空器、
自动命名或推送通知。通过开发 UI 发起的直接请求仍然可用。请勿同时从两个实例
驱动同一个聊天会话；每个进程都有各自的 RPC worker 管理器。

`make dev` 需要 [Air](https://github.com/air-verse/air) 来实现 Go 热重载：

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` 属于开发用的底层配套机制，并非受支持的生产环境
多实例模式。

## 卸载

```bash
pi remove npm:@ygncode/pi-web@beta
```

这会运行包的 `preuninstall` 脚本（`uninstall.sh`，Windows 上是 `uninstall.ps1`），
停止正在运行的实例，并删除：

- pi-web 二进制文件（`~/.pi/agent/bin/pi-web`，独立安装则为 `/usr/local/bin/pi-web`）
- 版本文件（`~/.pi/agent/pi-web-version`）
- 运行时状态文件（`~/.pi/agent/pi-web/pi-web-state.json`）
- 自启动配置（macOS 上的 launchd plist、Linux 上的 systemd 用户服务、Windows 上的 Run 注册表项 + 启动器脚本）

你的数据会被保留，以便日后重新安装时能接着上次的进度继续：
`~/.pi/agent/pi-web.sqlite`、位于 `~/.pi/agent/sessions/` 下的会话文件，
以及 `~/.config/pi-web/env`（包括 `PI_WEB_TOKEN`）。如需彻底清空，请手动删除这些内容。

## 使用

```bash
# Start on the default port (31415)
pi-web

# Start and open a browser
pi-web -o

# Custom port
pi-web -p 8080

# Override bind host (loopback is unauthenticated by default)
pi-web --host 127.0.0.1

# Non-loopback bind requires a token — pi-web refuses to start otherwise
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web --host 192.168.1.50
```

默认情况下，pi-web 绑定到 `127.0.0.1`。如果 Tailscale 正在运行并启用了 MagicDNS
**且已设置 `PI_WEB_TOKEN`**，pi-web 还会执行
`tailscale serve --bg --https=<port> http://127.0.0.1:<port>`，并打印 HTTPS tailnet URL。
如果未设置令牌，pi-web 仅保持仅回环访问并跳过 Tailscale Serve，
这样 tailnet 中的其他节点就无法在未经认证的情况下访问该 agent。
任何显式的非回环地址绑定同样需要设置 `PI_WEB_TOKEN`；可作为本地测试用途传入 `--insecure` 覆盖此要求。

## 远程访问

让 pi-web 在本地监听，然后在 tailnet 中的手机或笔记本上使用打印出的
Tailscale HTTPS URL。

在 macOS 上，交互式安装并打开 Tailscale，批准管理员提示，然后登录。
随后运行 `/pi-web restart`，再运行 `/remote`。

在 Linux 上，请在安装/运行 pi-web 之前先允许你的用户管理 Tailscale，
否则 `tailscale serve` 可能需要 sudo，且自启动可能失败：

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> 默认情况下，除非设置了 `PI_WEB_TOKEN`，pi-web 拒绝绑定到非回环地址 ——
> 否则任何能访问该绑定地址的人都可以查看会话并向 pi 发送指令。
> 如需在本地网络测试时覆盖此保护，请传入 `--insecure`。
> **不要在 Tailscale 上或任何可从本机外部访问的地址上使用 `--insecure`。**
>
> 客户端可以通过 `Authorization: Bearer <token>` 请求头、`X-Pi-Token` 请求头，
> 或一次性通过 `?token=<token>`（或登录提示）传递令牌。当令牌通过查询字符串传递时，
> pi-web 会设置一个 `pi_token` cookie，并重定向到去掉令牌的同一 URL，
> 因此令牌不会滞留在地址栏或浏览器历史中。脚本和自动化请优先使用请求头形式。

## 浏览器聊天

打开会话页面，使用底部编辑器继续该确切会话。

- `Enter` 发送，`Shift+Enter` 插入换行
- 可直接将图片拖放或粘贴到编辑器中
- 模型选择器和思考级别选择器位于顶部 —— 更改会立即应用于底层的 pi worker
- 每个活跃会话都有自己专属的 `pi --mode rpc` worker，因此不同会话不会互相阻塞

## 分享会话

在会话页面点击 **Share** 创建一个秘密 GitHub Gist。

要求：
- 已安装 `gh`
- 已完成 `gh auth login`

分享会返回：
- 秘密 gist URL
- 预览 URL：`https://pi.dev/session/#<gistId>`

分享的 gist 是快照，不会实时更新。

## 登录时自启动

### macOS

```bash
cp init/com.pi-web.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.pi-web.plist
```

### Linux（systemd）

```bash
# Install the systemd user service
mkdir -p ~/.config/systemd/user
cp init/pi-web.service ~/.config/systemd/user/

# Optional: set your PI_WEB_TOKEN for non-loopback binds
# (or use /pi-web set-token <token> from inside pi)
mkdir -p ~/.config/pi-web
echo 'PI_WEB_TOKEN=your-token-here' > ~/.config/pi-web/env

# Enable and start
systemctl --user daemon-reload
systemctl --user enable --now pi-web.service

# Check status
systemctl --user status pi-web.service

# View logs
journalctl --user -u pi-web.service -f
```

> 若要让服务在开机时（登录之前）启动，请改用系统服务：
> 将 `init/pi-web.service` 复制到 `/etc/systemd/system/` 并使用 `sudo systemctl`。

### Windows

安装程序会自动配置此项，且无需管理员权限：在
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` 下的 `pi-web` 条目
会在登录时启动 `~/.config/pi-web/pi-web-start.vbs`，该脚本在加载
`~/.config/pi-web/env`（`PI_WEB_TOKEN`、`PATH`、...）之后以隐藏方式
（无控制台窗口）启动二进制文件。

手动管理方式如下：

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows 上没有服务监管：如果 pi-web 崩溃，它会一直保持停止状态
直到下次登录（在其他平台上 launchd/systemd 会自动重启它）。
