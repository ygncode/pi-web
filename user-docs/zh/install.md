# 安装与使用

## 功能特性

### 远程控制

- 在浏览器中通过文本或图片附件继续任意会话
- 用后续消息引导正在进行的响应，或将消息排队等到响应结束后发送
- `/` 面板用于提示模板和技能，`@` 自动补全项目中的文件和文件夹
- 直接从 Web UI 针对任意项目路径启动全新会话
- 按会话在浏览器内切换模型和思考等级
- 按会话的 worker 状态（空闲 / 运行中 / 错误），崩溃时自动恢复
- 多个会话并行运行——在一个会话中启动任务，同时观看另一个会话的流式输出
- 定时器运行提示词的日程（`/schedules`），每次运行都在新会话中
- 浮动的 btw 侧聊，便于在会话旁快速提问
- 审查未提交的 git diff，对行进行评论，并将审查发送给 pi
- `PI_WEB_TOKEN` 用于安全的局域网暴露——任何显式非回环绑定默认都要求设置

### 阅读会话

- 按项目浏览会话，按名称搜索，并浏览完整消息树
- 在侧边栏中重命名会话，归档或删除会话或整个项目
- 自动生成会话标题
- Artifacts 标签页用于查看 agent 写入的文件和较大的代码块；笔记和注释位于同一侧边栏
- 在 pi 仍在运行时实时增量更新（通过 fsnotify；约毫秒级延迟）
- 跟随模式用于跟踪活跃会话
- 指向单条消息的深度链接
- 按会话统计 token、成本和模型使用量
- 响应就绪时通过声音、浏览器和（HTTPS 下）推送通知提醒
- 将会话下载为 JSONL
- 将静态快照分享为 secret GitHub Gist
- `/web`、`/remote`、`/refresh` 和 `/pi-web`（`status`、`version`、`path`、`token`、`set-token`、`start`、`stop`、`restart`、`remote`、`update`）pi 命令，用于打开会话、远程 QR、会话同步以及管理服务器及其 token
- `/skill:pi-web`（`pi-web-ctl`）让会话可以用自然语言驱动 pi-web：创建、重命名和发送消息给会话，添加项目，管理日程、项目草稿本和设置

## 要求

- [Go](https://go.dev) 1.25+（仅从源码构建时需要）
- `PATH` 中需要有 `pi`，用于浏览器聊天/模型切换
- 可选：`gh` 用于分享
- Windows 上：pi 的 shell 工具需要一个 bash shell —— [Git for Windows](https://git-scm.com/download/win) 即可（参见 pi 的 Windows 文档）

## 安装

### Pi 包（推荐）

```bash
pi install npm:@ygncode/pi-web@beta
```

这一条命令会：
- 将 npm pi 包安装到 pi 的包目录下
- 运行包的 `postinstall` 脚本（`install.sh`，Windows 上为 `install.ps1`）
- 从 GitHub Releases 下载与你的包版本和平台匹配的 pi-web 二进制文件
- 将其安装到 `~/.pi/agent/bin/pi-web`（Windows 上为 `pi-web.exe`）
- 设置登录时自动启动（macOS 上为 launchd，Linux 上为 systemd，Windows 上为 Run 键启动器）
- 注册 `/web`、`/remote`、`/refresh` 和 `/pi-web` pi 命令（运行 `/pi-web help` 查看其子命令，包括 `token` 和 `set-token`）

会话自动标题内置于 pi-web（而非扩展）中，在 `/settings` 页面配置。它默认开启：pi-web 使用内置的免费词语启发式方法（不依赖 AI）自动为会话命名，并在每条新消息时重新命名。你可以切换为每个会话只命名一次，和/或选择模型来生成更智能的标题以替代启发式方法。

在 Linux 上，自动启动配置为用户 systemd 服务，位于 `~/.config/systemd/user/pi-web.service`。安装程序会将其 `ExecStart` 改写为实际安装的二进制路径。如果运行时可用 Tailscale，pi-web 会通过 Tailscale Serve HTTPS 发布本地服务器。如果用户 systemd 不可用，可用 `~/.pi/agent/bin/pi-web -o` 手动运行。

要仅为特定项目安装（通过 `.pi/settings.json` 与团队共享）：

```bash
pi install -l npm:@ygncode/pi-web@beta
```

然后重启 pi（或运行 `/reload`），并使用 `/web`、`/pi-web`、`/remote`、`/refresh`。使用 `/pi-web token` 和 `/pi-web set-token` 管理访问 token。

如果 npm 在重命名 `@ygncode/pi-web` 时以 `ENOTEMPTY` 中止，请删除 npm 的过期隐藏备份目录并重新安装 beta 通道：

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### 快速安装（无需构建工具）

macOS / Linux：

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows（PowerShell）：

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

这会下载最新的 pi-web 二进制文件，安装到 `/usr/local/bin`（Windows 上为 `~/.pi/agent/bin`），并设置登录时自动启动。无需 Go、Node 或 pi。

### 下载二进制文件

预构建的二进制文件附加在每个 [GitHub Release](https://github.com/ygncode/pi-web/releases) 上。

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

然后将其移到你的 PATH：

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

前端 bundle 由 `web/assets_embed.go` 嵌入，因此 `go build` 需要先存在
`web/dist`。`make build` 按顺序执行这两个步骤；如果手动构建，请先运行
`npm --prefix web install && npm --prefix web run build`，再运行
`go build ./cmd/pi-web`。

### 与已安装实例并行开发

让已安装实例继续在端口 `31415` 上运行，然后以开发模式启动源码检出：

```bash
make dev
```

打开 `http://127.0.0.1:31416`。`make dev` 设置内部环境变量 `PI_WEB_DEV=1`
开发环境，因此源码检出与已安装实例共享会话、设置和 SQLite 数据，同时保留
独立的开发运行时锁和状态文件。常规已安装和手动启动的实例保持不变，保留原有
的单实例行为。

为防止重复的自主工作，开发模式不运行日程循环、聊天队列排空器、自动标题或
推送通知。通过开发 UI 直接发起的请求仍然有效。不要同时从两个实例驱动同一个
聊天会话；每个进程都有自己的 RPC worker 管理器。

`make dev` 需要 [Air](https://github.com/air-verse/air) 来实现 Go 热重载：

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` 是开发测试基础设施，不是受支持的生产多实例模式。

## 卸载

```bash
pi remove npm:@ygncode/pi-web@beta
```

这会运行包的 `preuninstall` 脚本（`uninstall.sh`，Windows 上为 `uninstall.ps1`），
停止正在运行的实例并移除：

- pi-web 二进制文件（`~/.pi/agent/bin/pi-web`，独立安装则为 `/usr/local/bin/pi-web`）
- 版本文件（`~/.pi/agent/pi-web-version`）
- 运行时状态文件（`~/.pi/agent/pi-web/pi-web-state.json`）
- 自动启动配置（macOS 上为 launchd plist，Linux 上为 systemd 用户服务，Windows 上为 Run 键条目 + 启动器脚本）

你的数据会被保留，以便之后重新安装时从上次中断处继续：
`~/.pi/agent/pi-web.sqlite`、`~/.pi/agent/sessions/` 下的会话文件，以及
`~/.config/pi-web/env`（包括 `PI_WEB_TOKEN`）。如需全新开始，请手动删除它们。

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

默认情况下，pi-web 绑定到 `127.0.0.1`。如果 Tailscale 正在使用 MagicDNS 运行**并且设置了 `PI_WEB_TOKEN`**，pi-web 还会运行 `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` 并打印 HTTPS tailnet URL。若无 token，pi-web 保持仅回环并跳过 Tailscale Serve，这样 tailnet 对等节点无法未经认证访问 agent。任何显式非回环绑定同样需要设置 `PI_WEB_TOKEN`；可在本地测试时传入 `--insecure` 覆盖。

## 远程访问

让 pi-web 在本地监听，然后在 tailnet 上的手机或笔记本电脑上使用打印出的 Tailscale HTTPS URL。

在 macOS 上，以交互方式安装并打开 Tailscale，批准管理员提示并登录。然后运行 `/pi-web restart`，接着运行 `/remote`。

在 Linux 上，在安装/运行 pi-web 之前允许你的用户管理 Tailscale，否则 `tailscale serve` 可能需要 sudo 且自动启动可能失败：

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> 默认情况下，pi-web 拒绝绑定到非回环地址，除非设置了 `PI_WEB_TOKEN` —— 否则任何能访问该绑定地址的人都可以查看会话并向 pi 发送指令。要在本地网络测试中覆盖此保护，请传入 `--insecure`。**不要在 Tailscale 或任何可从你的机器外部访问的地址上使用 `--insecure`。**
>
> 客户端可以通过 `Authorization: Bearer <token>` 头、`X-Pi-Token` 头，或通过一次 `?token=<token>`（或登录提示）传入 token。当 token 通过查询字符串到达时，pi-web 会设置一个 `pi_token` cookie 并重定向到去掉了 token 的同一 URL，这样它不会留在地址栏或浏览器历史中。对于脚本和自动化，优先使用请求头形式。

## 浏览器聊天

打开会话页面，使用底部的输入框继续该会话。

- `Enter` 发送，`Shift+Enter` 插入换行
- 直接将图片粘贴到输入框，或用附件按钮选择图片
- 模型选择器和思考等级选择器位于输入框工具栏 —— 更改会立即应用到下层 pi worker
- 当 pi 正在工作时，`Enter` 引导当前响应；Queue 按钮会持有消息直到本次运行结束
- 在消息开头输入 `/` 可调出提示模板和技能，或在任意位置输入 `@` 以获取文件或文件夹路径
- 每个活跃会话都有自己的专用 `pi --mode rpc` worker，因此不同会话不会互相阻塞

## 分享会话

打开会话页面上的会话操作菜单，选择 **分享** 来创建 secret GitHub Gist。

要求：
- 已安装 `gh`
- 已完成 `gh auth login`

分享返回：
- secret gist URL
- 位于 `https://pi.dev/session/#<gistId>` 的预览 URL

分享的 gist 是快照，不会实时更新。

## 登录时自动启动

### macOS

```bash
cp init/com.pi-web.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.pi-web.plist
```

### Linux (systemd)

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

> 要让服务在启动时（登录前）运行，请改用系统服务：
> 将 `init/pi-web.service` 复制到 `/etc/systemd/system/` 并使用 `sudo systemctl`。

### Windows

安装程序会自动配置此项，无需管理员权限：
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` 下的
`pi-web` 条目会在登录时启动 `~/.config/pi-web/pi-web-start.vbs`，
该脚本在加载 `~/.config/pi-web/env`
（`PI_WEB_TOKEN`、`PATH`、...）后隐藏启动二进制文件（不显示控制台窗口）。

手动管理：

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows 上没有服务监督：如果 pi-web 崩溃，它会保持停止直到下次登录（其他平台上 launchd/systemd 会自动重启它）。
