# 安装与使用

## 功能特性

### 远程控制

- 在浏览器中继续任意会话，支持文本或图片附件
- 用后续消息引导正在运行的响应，或将消息加入队列，待其完成后发送
- `/` 面板可选用提示词模板和技能，`@` 可自动补全项目中的文件和文件夹
- 直接在 Web 界面中针对任意项目路径启动全新会话
- 在浏览器内切换模型和选择思考级别，按会话独立设置
- 每个会话的 worker 状态（空闲 / 运行中 / 错误），崩溃后自动恢复
- 多个会话并行运行——在一个会话中启动工作，同时观看另一个会话的流式输出
- 按定时器运行提示词的计划任务（`/schedules`），每次运行都在新会话中进行
- 浮动的 btw 侧边聊天，可在会话旁快速提问
- 审查未提交的 git diff，对代码行添加评论，并将审查发送给 pi
- `PI_WEB_TOKEN` 用于安全地在局域网中开放访问——默认情况下，任何显式的非回环绑定都必须设置

### 阅读会话

- 按项目浏览会话、按名称搜索，并在完整的消息树中导航
- 在侧边栏中重命名会话，以及归档或删除会话乃至整个项目
- 自动生成会话标题
- “产物”标签页展示代理写入的文件和较大的代码块；笔记和批注也在同一侧边栏中
- pi 仍在运行时实时增量更新（通过 fsnotify；约毫秒级延迟）
- 跟随模式，用于追踪活动会话的最新内容
- 指向单条消息的深层链接
- 每个会话的 token、费用和模型使用情况
- 响应就绪时提供声音、浏览器和（通过 HTTPS 的）推送通知
- 将会话下载为 JSONL
- `/web`、`/remote`、`/refresh` 和 `/pi-web`（`status`、`version`、`path`、`token`、`set-token`、`start`、`stop`、`restart`、`remote`、`update`）等 pi 命令，用于打开会话、显示远程 QR 码、同步会话，以及管理服务器及其令牌
- `/skill:pi-web`（`pi-web-ctl`）让会话能够用自然语言操控 pi-web：创建、重命名会话并向其发送消息，添加项目，以及管理计划任务、项目便笺和设置

## 环境要求

- [Go](https://go.dev) 1.25+（仅从源码构建时需要）
- `PATH` 中有 `pi`，用于浏览器聊天/模型切换
- 可选：`gh`，用于显示和创建拉取请求
- 在 Windows 上：pi 的 shell 工具需要 bash shell——[Git for Windows](https://git-scm.com/download/win) 即可满足（参见 pi 的 Windows 文档）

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
- 设置登录时自动启动（macOS 上使用 launchd，Linux 上使用 systemd，Windows 上使用 Run 键启动器）
- 注册 `/web`、`/remote`、`/refresh` 和 `/pi-web` 等 pi 命令（运行 `/pi-web help` 查看其子命令，包括 `token` 和 `set-token`）

会话自动命名功能内置于 pi-web（而非扩展）中，可在 `/settings` 页面配置。该功能默认开启：pi-web 使用免费的内置词语启发式算法（不使用 AI）自动为会话命名，并在每条新消息到来时重新命名。你可以改为每个会话只命名一次，和/或选择一个模型来代替启发式算法，生成更智能的标题。

在 Linux 上，自动启动配置为位于 `~/.config/systemd/user/pi-web.service` 的用户级 systemd 服务。安装程序会将其 `ExecStart` 改写为实际安装的二进制文件路径。如果运行时 Tailscale 可用，pi-web 会通过 Tailscale Serve HTTPS 发布 localhost 服务器。如果用户级 systemd 不可用，请使用 `~/.pi/agent/bin/pi-web -o` 手动运行。

如需仅为特定项目安装（通过 `.pi/settings.json` 与团队共享）：

```bash
pi install -l npm:@ygncode/pi-web@beta
```

然后重启 pi（或运行 `/reload`），即可使用 `/web`、`/pi-web`、`/remote`、`/refresh`。使用 `/pi-web token` 和 `/pi-web set-token` 管理你的访问令牌。

如果 npm 在重命名 `@ygncode/pi-web` 时因 `ENOTEMPTY` 中止，请删除 npm 遗留的隐藏备份目录，然后重新安装 beta 渠道版本：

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

这会下载最新的 pi-web 二进制文件，将其安装到 `/usr/local/bin`（Windows 上为 `~/.pi/agent/bin`），并设置登录时自动启动。无需 Go、Node 或 pi。

### 下载二进制文件

每个 [GitHub Release](https://github.com/ygncode/pi-web/releases) 都附有预构建的二进制文件。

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

前端包由 `web/assets_embed.go` 嵌入，因此 `go build` 需要
`web/dist` 事先存在。`make build` 会按顺序完成这两个步骤；如果你
手动构建，请先运行 `npm --prefix web install && npm --prefix web run build`，再运行
`go build ./cmd/pi-web`。

### 与已安装实例并行开发

让已安装的实例继续在端口 `31415` 上运行，然后以开发模式启动源码
检出：

```bash
make dev
```

打开 `http://127.0.0.1:31416`。`make dev` 会设置内部的 `PI_WEB_DEV=1`
开发环境变量，使源码检出与已安装实例共享会话、设置和
SQLite 数据，同时保留独立的开发
运行时锁和状态文件。常规安装的实例和手动启动的实例
不受影响，仍保持原有的单实例行为。

为避免重复的自主工作，开发模式不会运行
计划任务循环、聊天队列处理器、自动命名或推送通知。通过开发界面
直接发起的请求仍然有效。请勿同时从两个实例操作同一个
聊天会话；每个进程都有自己的 RPC worker
管理器。

`make dev` 需要 [Air](https://github.com/air-verse/air) 来实现 Go 热重载：

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` 是开发工具的内部机制，并非受支持的生产环境
多实例模式。

## 卸载

```bash
pi remove npm:@ygncode/pi-web@beta
```

这会运行包的 `preuninstall` 脚本（`uninstall.sh`，Windows 上为 `uninstall.ps1`），
该脚本会停止正在运行的实例并移除：

- pi-web 二进制文件（`~/.pi/agent/bin/pi-web`，独立安装时为 `/usr/local/bin/pi-web`）
- 版本文件（`~/.pi/agent/pi-web-version`）
- 运行时状态文件（`~/.pi/agent/pi-web/pi-web-state.json`）
- 自动启动配置（macOS 上的 launchd plist、Linux 上的 systemd 用户服务、Windows 上的 Run 键条目和启动器脚本）

你的数据会被保留，以便日后重新安装时能从上次中断的地方继续：
`~/.pi/agent/pi-web.sqlite`、`~/.pi/agent/sessions/` 下的会话文件，
以及 `~/.config/pi-web/env`（包括 `PI_WEB_TOKEN`）。如果想彻底清除，请手动删除这些内容。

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

默认情况下，pi-web 绑定到 `127.0.0.1`。如果 Tailscale 正在运行且启用了 MagicDNS，**并且设置了 `PI_WEB_TOKEN`**，pi-web 还会运行 `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` 并打印 HTTPS tailnet URL。没有令牌时，pi-web 仅监听回环地址并跳过 Tailscale Serve，因此 tailnet 中的其他设备无法在未经身份验证的情况下访问代理。任何显式的非回环绑定也要求设置 `PI_WEB_TOKEN`；如需在本地测试时绕过此限制，请传入 `--insecure`。

## 远程访问

让 pi-web 保持在本地监听，然后在 tailnet 中的手机或笔记本电脑上使用打印出的 Tailscale HTTPS URL。

在 macOS 上，以交互方式安装并打开 Tailscale，批准管理员提示，然后登录。接着运行 `/pi-web restart`，再运行 `/remote`。

在 Linux 上，请在安装/运行 pi-web 之前允许你的用户管理 Tailscale，否则 `tailscale serve` 可能需要 sudo，自动启动也可能失败：

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> 默认情况下，除非设置了 `PI_WEB_TOKEN`，否则 pi-web 拒绝绑定到非回环地址——不然任何能够访问该绑定地址的人都可以查看会话并向 pi 发送指令。如需在本地网络测试时绕过此保护，请传入 `--insecure`。**请勿在 Tailscale 或任何可从你的机器外部访问的地址上使用 `--insecure`。**
>
> 客户端可以通过 `Authorization: Bearer <token>` 请求头、`X-Pi-Token` 请求头传递令牌，或通过 `?token=<token>`（或登录提示）一次性传递。当令牌通过查询字符串传入时，pi-web 会设置 `pi_token` cookie，并重定向到去除令牌后的同一 URL，这样令牌就不会留在地址栏或浏览器历史记录中。脚本和自动化场景请优先使用请求头形式。

## 使用你的其他机器

一个 pi-web 可以显示并继续你其他机器上的 pi 会话，例如一台台式机和一台家庭服务器。你在一台机器上打开 pi-web，它会通过 Tailscale 连接到其他机器。每台机器都保留自己的会话、仓库、工具和模型登录信息。

> **安全提示：** 任何能使用此 pi-web 的人都可以在你添加到其中的每台机器上运行命令。请只添加你自己拥有的机器，对两个令牌都要保密，并且只将机器添加到你像信任这些机器本身一样信任的 pi-web 中。访问是单向的：你添加的机器无法使用当前这台机器。

**在你要添加的每台机器上：**

1. 安装 pi 并登录模型提供商。
2. 安装 Tailscale 并加入同一个 tailnet。
3. 安装 pi-web。版本必须包含 **设置 → 机器**。
4. 在 pi 中使用 `/pi-web status` 查看其 URL，使用 `/pi-web token` 查看其令牌。请使用 `remote:` URL，并去掉 `?token=` 及其后的所有内容。它应类似于 `https://machine.tailnet.ts.net:31415`。

**在你打开 pi-web 的机器上：**

1. 确保它也有令牌。没有令牌时，pi-web 会拒绝添加机器。如果 `/pi-web token` 显示没有令牌，请使用 `/pi-web set-token <token>` 设置一个，然后运行 `/pi-web restart`。重启会停止所有正在运行的会话。
2. 打开 **设置 → 机器**，选择 **添加机器**。
3. 输入另一台机器的 Tailscale URL 和令牌，选择 **测试连接**，然后保存。

现在页面顶部会出现一个机器按钮。它默认为 **所有机器**，在一处显示全部内容：

- 侧边栏列出每台机器的项目和会话，并按机器分组。
- **管理项目** 中有一个 **机器** 菜单，用于选择你要更改哪台机器。
- 输入内容后，搜索（`⌘K`）会查找每台机器上的会话。

消息框下方的状态栏显示该会话所在机器的 CPU 和内存使用量。你可以在 **设置 → 会话显示** 中将其关闭。

如需一次只查看一台机器，请通过顶部的机器按钮选择它。pi-web 会在此浏览器中记住你的选择。

每个会话仍在其自己的机器上运行，消息框会显示是哪一台。会话的文件、git、笔记、模型和 MCP 服务器都属于那台机器，其计划任务也是如此。你的主题、字体、语言和声音在所有机器上保持一致。你可以在不同的标签页中打开来自不同机器的会话。如需同时打开多个会话标签页，请使用 Tailscale HTTPS URL：通过 `http://127.0.0.1` 访问时，第三个标签页可能会无法加载。

### 多台机器的设置

你所打开的 pi-web 上的 **设置** 可管理你的所有机器。

- **所有机器共用一套：** 主题、字体、语言、声音、通知以及会话显示的内容。只需更改一次，即可应用于每台机器的会话。
- **每台机器各自独立：** 默认模型、MCP 服务器、计划任务、会话标题以及其他一些选项。在该部分顶部选择一台机器，然后更改其设置。**计划任务** 会同时列出所有机器。

**计划任务** 页面列出每台机器的计划任务。每个计划任务都在其所属的机器上运行，并且仅在那台机器上的 pi-web 运行时才会执行。

机器离线时，你无法更改其设置。其他机器仍可正常工作。

### 机器状态

| 状态 | 处理方法 |
|---|---|
| 就绪 | 无需操作 |
| 离线 | 其他机器仍可正常工作。请检查该机器是否已开机、已连接到 Tailscale 并正在运行 pi-web |
| 令牌被拒绝 | 其令牌已更改。编辑该机器并输入新令牌 |
| 需要更新 pi-web | 在该机器上更新 pi-web |
| pi 没有可用的模型 | 在该机器上的 pi 中登录模型提供商 |

移除机器只会将其从列表中去掉；其会话仍保留在原处。如需撤销访问权限，例如在丢失笔记本电脑之后，请在曾添加到该笔记本电脑的那些机器上更改 `PI_WEB_TOKEN`，然后在每台机器上重启 pi-web。

你输入的令牌存储在 `~/.pi/agent/pi-web/machines.json` 中，仅你的用户可读取。

### 无界面模式：没有自己网页的机器

如果你只通过另一个 pi-web 使用某台机器，可以关闭它自己的网页。这称为无界面模式。它仍是同一个 pi-web：会话、计划任务和设置照常工作，但只能从添加了该机器的 pi-web 中使用。该机器自己的地址不会显示任何页面，也不会显示登录表单。

请先将该机器添加到你的主 pi-web，并检查其状态是否为 **就绪**。

**开启。** 在不需要网页的机器上：

1. 将这一行添加到 `~/.config/pi-web/env`：

   ```
   PI_WEB_HEADLESS=1
   ```

2. 在 pi 中运行 `/pi-web restart`。这会停止该机器上正在运行的会话。

**关闭。** 删除这一行，然后再次运行 `/pi-web restart`。

如果你手动启动 pi-web，请改用 `pi-web --headless`。无界面模式需要令牌：没有令牌时 pi-web 不会启动。

> 当某台机器处于无界面模式且你的主 pi-web 已关闭时，你无法从浏览器访问该机器。你仍可以在其终端中使用 pi。

## 浏览器聊天

打开会话页面，使用底部的输入框继续该会话。

- `Enter` 发送，`Shift+Enter` 插入换行
- 将图片直接粘贴到输入框中，或使用附件按钮选择图片
- 模型选择器和思考级别选择器位于输入框工具栏中——更改会立即应用到底层的 pi worker
- pi 工作时，`Enter` 会将消息加入队列直到运行结束，`Ctrl+Enter`（或 `⌘Enter`）则会引导当前响应。在手机上，先将消息加入队列，再点按该消息所在行的箭头即可进行引导。停止按钮会取消运行
- 在消息开头输入 `/` 可选用提示词模板和技能，在任意位置输入 `@` 可插入文件或文件夹路径
- 每个活动会话都有自己专用的 `pi --mode rpc` worker，因此不同会话不会相互阻塞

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

> 如需让服务在开机时（登录之前）启动，请改用系统服务：
> 将 `init/pi-web.service` 复制到 `/etc/systemd/system/`，并使用 `sudo systemctl`。

### Windows

安装程序会自动完成此配置，无需管理员权限：
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` 下的 `pi-web` 条目
会在登录时启动 `~/.config/pi-web/pi-web-start.vbs`，后者在加载 `~/.config/pi-web/env`
（`PI_WEB_TOKEN`、`PATH` 等）之后，以隐藏方式（无控制台窗口）
启动二进制文件。

如需手动管理：

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows 上没有服务监管：如果 pi-web 崩溃，它会保持停止状态，
直到下次登录（在其他平台上，launchd/systemd 会自动将其
重启）。

## 故障排查

### 某个提供商在终端中可用，但其模型在 pi-web 中缺失

该提供商很可能是从你在 `~/.zshrc` 或 `~/.bashrc` 中设置的变量获取登录信息的。登录时启动的 pi-web 不会读取这些文件。请将该变量也写入 `~/.config/pi-web/env`。

例如，如果 Claude Code 使用 `CLAUDE_CODE_OAUTH_TOKEN` 登录：

1. 将下面这一行添加到 `~/.config/pi-web/env`，不要加 `export`，也不要加引号：

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. 在 pi 中运行 `/pi-web restart`。这会停止 pi-web 正在运行的会话。

随后，这些模型就会出现在模型选择器中。如果你以后更改了令牌，也要在此文件中同步更改，并再次重启。

在 macOS 上，这需要比 beta.45 更新的版本。如果你在 macOS 或 Linux 上手动启动 pi-web，它不会读取此文件，而是使用启动它的那个终端中的变量。
