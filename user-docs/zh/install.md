# 安装与使用

## 功能特性

### 远程控制

- 在浏览器中继续任意会话，可附带文本或图片附件
- 通过追加消息引导正在生成的回复，或将消息排队，在回复完成后发送
- 用 `/` 调出提示词模板和技能面板，用 `@` 自动补全项目中的文件和文件夹
- 直接在网页界面中针对任意项目路径开启全新会话
- 在浏览器中按会话切换模型和选择思考级别
- 按会话显示 worker 状态（空闲 / 运行中 / 错误），崩溃后自动恢复
- 多个会话并行运行——在一个会话中启动任务，同时观看另一个会话的流式输出
- 按定时器运行提示词的计划任务（`/schedules`），每次运行都在新会话中进行
- 悬浮的 btw 侧聊窗口，可在会话旁快速提问
- 审查未提交的 git diff，对代码行添加评论，并将审查结果发送给 pi
- `PI_WEB_TOKEN` 用于安全地在局域网中开放访问——任何显式的非回环地址绑定默认都需要它

### 阅读会话

- 按项目浏览会话、按名称搜索，并浏览完整的消息树
- 在侧边栏中重命名会话，归档或删除会话乃至整个项目
- 自动生成会话标题
- Artifacts 标签页收录代理写入的文件和较大的代码块；笔记和批注位于同一侧边栏
- 活动视图：每一轮思考和工具调用在聊天中只占一行，点击即可查看各个步骤。可在 **Settings → Session Display** 中关闭
- pi 仍在运行时实时增量更新（通过 fsnotify；延迟为毫秒级）
- 跟随模式，用于持续追踪活跃会话
- 指向单条消息的深层链接
- 按会话统计 token、费用和模型用量
- 回复就绪时发出声音通知、浏览器通知和（通过 HTTPS 时）推送通知
- 将会话下载为 JSONL
- `/web`、`/remote`、`/refresh` 和 `/pi-web`（`status`、`version`、`path`、`token`、`set-token`、`start`、`stop`、`restart`、`remote`、`update`）等 pi 命令，用于打开会话、显示远程访问 QR 码、同步会话，以及管理服务器及其令牌
- `/skill:pi-web`（`pi-web-ctl`），让会话能够用自然语言操控 pi-web：创建、重命名会话并向其发送消息，添加项目，以及管理计划任务、项目草稿板和设置

## 环境要求

- [Go](https://go.dev) 1.25+（仅从源码构建时需要）
- `PATH` 中有 `pi`，用于浏览器聊天和模型切换
- 可选：`gh`，用于显示和打开拉取请求
- 在 Windows 上：pi 的 shell 工具需要 bash shell——安装 [Git for Windows](https://git-scm.com/download/win) 即可（参见 pi 的 Windows 文档）

## 安装

### Pi 软件包（推荐）

```bash
pi install npm:@ygncode/pi-web@beta
```

这一条命令会：
- 将 npm 版 pi 软件包安装到 pi 的软件包目录下
- 运行软件包的 `postinstall` 脚本（`install.sh`，在 Windows 上为 `install.ps1`）
- 从 GitHub Releases 下载与你的软件包版本和平台匹配的 pi-web 二进制文件
- 将其安装到 `~/.pi/agent/bin/pi-web`（Windows 上为 `pi-web.exe`）
- 设置登录时自动启动（macOS 上使用 launchd，Linux 上使用 systemd，Windows 上使用 Run 注册表项启动器）
- 注册 `/web`、`/remote`、`/refresh` 和 `/pi-web` 这些 pi 命令（运行 `/pi-web help` 查看其子命令，包括 `token` 和 `set-token`）

会话自动命名功能内置于 pi-web（而非扩展），可在 `/settings` 页面中配置。该功能默认开启：pi-web 使用内置的免费词语启发式规则（不使用 AI）自动为会话命名，并在每条新消息后重新生成标题。你可以改为每个会话只命名一次，和/或选择一个模型来代替启发式规则，生成更智能的标题。

在 Linux 上，自动启动配置为用户级 systemd 服务，位于 `~/.config/systemd/user/pi-web.service`。安装程序会将其中的 `ExecStart` 改写为二进制文件的实际安装路径。如果运行时 Tailscale 可用，pi-web 会通过 Tailscale Serve HTTPS 发布 localhost 服务器。如果用户级 systemd 不可用，请使用 `~/.pi/agent/bin/pi-web -o` 手动运行。

如果只想为某个特定项目安装（通过 `.pi/settings.json` 与团队共享）：

```bash
pi install -l npm:@ygncode/pi-web@beta
```

然后重启 pi（或运行 `/reload`），即可使用 `/web`、`/pi-web`、`/remote`、`/refresh`。使用 `/pi-web token` 和 `/pi-web set-token` 管理访问令牌。

如果 npm 在重命名 `@ygncode/pi-web` 时因 `ENOTEMPTY` 中止，请删除 npm 遗留的过期隐藏备份目录，然后重新安装 beta 渠道版本：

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

此操作会下载最新的 pi-web 二进制文件，安装到 `/usr/local/bin`（Windows 上为 `~/.pi/agent/bin`），并设置登录时自动启动。无需 Go、Node 或 pi。

### 下载二进制文件

每个 [GitHub Release](https://github.com/ygncode/pi-web/releases) 都附带预编译的二进制文件。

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

然后将其移动到 PATH 中的目录：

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

前端打包产物由 `web/assets_embed.go` 嵌入，因此执行 `go build` 之前
`web/dist` 必须已经存在。`make build` 会按顺序完成这两个步骤；如果手动
构建，请在 `go build ./cmd/pi-web` 之前先运行
`npm --prefix web install && npm --prefix web run build`。

### 与已安装实例并行开发

让已安装的实例继续在端口 `31415` 上运行，然后以开发模式启动源码
检出目录：

```bash
make dev
```

打开 `http://127.0.0.1:31416`。`make dev` 会设置内部的 `PI_WEB_DEV=1`
开发环境变量，使源码检出版本与已安装实例共享会话、设置和
SQLite 数据，同时使用独立的开发运行时锁和状态文件。常规安装以及手动
启动的实例不受影响，仍保持原有的单实例行为。

为避免重复执行自主任务，开发模式不会运行计划任务循环、聊天队列处理器、
自动命名或推送通知。通过开发界面发出的直接请求仍然有效。不要同时从两个
实例操作同一个聊天会话；每个进程都有自己的 RPC worker 管理器。

`make dev` 需要 [Air](https://github.com/air-verse/air) 来实现 Go 热重载：

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` 是开发辅助机制，并非受支持的生产环境多实例模式。

## 卸载

```bash
pi remove npm:@ygncode/pi-web@beta
```

此命令会运行软件包的 `preuninstall` 脚本（`uninstall.sh`，在 Windows
上为 `uninstall.ps1`），停止正在运行的实例并删除：

- pi-web 二进制文件（`~/.pi/agent/bin/pi-web`，独立安装时为 `/usr/local/bin/pi-web`）
- 版本文件（`~/.pi/agent/pi-web-version`）
- 运行时状态文件（`~/.pi/agent/pi-web/pi-web-state.json`）
- 自动启动配置（macOS 上的 launchd plist、Linux 上的 systemd 用户服务、Windows 上的 Run 注册表项和启动脚本）

你的数据会保留，以便日后重新安装时能接着使用：
`~/.pi/agent/pi-web.sqlite`、`~/.pi/agent/sessions/` 下的会话文件，
以及 `~/.config/pi-web/env`（包括 `PI_WEB_TOKEN`）。如果想彻底清除，请手动删除这些文件。

## 使用方法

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

默认情况下，pi-web 绑定到 `127.0.0.1`。如果 Tailscale 正在运行且启用了 MagicDNS，**并且设置了 `PI_WEB_TOKEN`**，pi-web 还会运行 `tailscale serve --bg --https=<port> http://127.0.0.1:<port>`，并打印 tailnet 的 HTTPS URL。如果没有令牌，pi-web 只监听回环地址并跳过 Tailscale Serve，因此 tailnet 中的其他设备无法在未经认证的情况下访问代理。任何显式的非回环地址绑定同样要求设置 `PI_WEB_TOKEN`；本地测试时可传入 `--insecure` 绕过此限制。

## 远程访问

让 pi-web 保持本地监听，然后在 tailnet 中的手机或笔记本电脑上使用打印出的 Tailscale HTTPS URL。

在 macOS 上，安装并以交互方式打开 Tailscale，批准管理员提示并登录。然后运行 `/pi-web restart`，再运行 `/remote`。

在 Linux 上，请在安装或运行 pi-web 之前允许你的用户管理 Tailscale，否则 `tailscale serve` 可能需要 sudo，自动启动也可能失败：

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> 默认情况下，除非设置了 `PI_WEB_TOKEN`，否则 pi-web 拒绝绑定到非回环地址——不然任何能访问该绑定地址的人都可以查看会话并向 pi 发送指令。如需在本地网络测试时绕过此保护，可传入 `--insecure`。**不要在 Tailscale 或任何可从本机以外访问的地址上使用 `--insecure`。**
>
> 客户端可以通过 `Authorization: Bearer <token>` 请求头、`X-Pi-Token` 请求头传递令牌，或通过 `?token=<token>`（或登录提示框）传递一次。当令牌通过查询字符串传入时，pi-web 会设置 `pi_token` cookie，并重定向到去掉令牌的同一 URL，使其不会残留在地址栏或浏览器历史记录中。脚本和自动化场景请优先使用请求头方式。

## 使用你的其他机器

一个 pi-web 可以显示并继续你其他机器上的 pi 会话，例如台式机和家庭服务器。你在一台机器上打开 pi-web，它会通过 Tailscale 连接到其他机器。每台机器各自保留自己的会话、代码仓库、工具和模型登录信息。

> **安全提示：**任何能使用这个 pi-web 的人，都可以在你添加到其中的每台机器上执行命令。只添加你自己拥有的机器，对两端的令牌保密，并且只将机器添加到你像信任这些机器本身一样信任的 pi-web 中。访问是单向的：被添加的机器无法使用当前这台机器。

**在每台要添加的机器上：**

1. 安装 pi 并登录某个模型提供商。
2. 安装 Tailscale 并加入同一个 tailnet。
3. 安装 pi-web。版本必须带有 **Settings → Machines**。
4. 在 pi 中使用 `/pi-web status` 查找其 URL，使用 `/pi-web token` 查找其令牌。请使用 `remote:` 那个 URL，并去掉 `?token=` 及其之后的所有内容。它应类似于 `https://machine.tailnet.ts.net:31415`。

**在你用来打开 pi-web 的机器上：**

1. 确保这台机器也设置了令牌。没有令牌时，pi-web 拒绝添加机器。如果 `/pi-web token` 未显示任何令牌，请用 `/pi-web set-token <token>` 设置一个，然后运行 `/pi-web restart`。重启会停止所有正在运行的会话。
2. 打开 **Settings → Machines** 并选择 **Add machine**。
3. 输入 Tailscale URL 和另一台机器的令牌，选择 **Test connection**，然后保存。

页面顶栏现在会出现一个机器按钮。它默认为 **All machines**，在一处显示所有内容：

- 侧边栏按机器分组，列出每台机器的项目和会话。
- **Manage Projects** 中有一个 **Machine** 菜单，用于选择要修改哪台机器。
- 输入内容后，搜索（`⌘K`）会查找所有机器上的会话。

消息框下方的状态栏显示该会话所在机器的 CPU 和内存占用情况。可在 **Settings → Session Display** 中关闭。

如需一次只查看一台机器，请从顶栏按钮中选择它。pi-web 会在当前浏览器中记住你的选择。

每个会话仍在其自己的机器上运行，消息框会显示是哪一台。会话的文件、git、笔记、模型和 MCP 服务器都属于那台机器，它的计划任务也是如此。主题、字体、语言和声音在所有机器上保持一致。你可以在不同标签页中打开来自不同机器的会话。如需同时保持多个会话标签页打开，请使用 Tailscale HTTPS URL：通过 `http://127.0.0.1` 访问时，第三个标签页可能停止加载。

### 多台机器的设置

你所打开的 pi-web 上的 **Settings** 可管理你的所有机器。

- **所有机器共用一套：**主题、字体、语言、声音、通知以及会话中显示的内容。修改一次即可应用到每台机器的会话。
- **每台机器单独设置：**默认模型、MCP 服务器、计划任务、会话标题以及其他几个选项。在相应分区顶部选择一台机器，然后修改其设置。**Schedules** 会一次列出所有机器。

**Schedules** 页面列出每台机器的计划任务。每个任务都在其所属机器上运行，且仅在该机器上的 pi-web 运行时执行。

机器离线时无法修改其设置。其他机器仍可正常使用。

### 机器状态

| 状态 | 处理方法 |
|---|---|
| Ready | 无需操作 |
| Offline | 其他机器仍可正常使用。检查该机器是否已开机、是否已连接 Tailscale 并正在运行 pi-web |
| Token rejected | 它的令牌已更改。编辑该机器并输入新令牌 |
| Needs a pi-web update | 从这里更新，见下文 |
| pi has no usable model | 在该机器上的 pi 中登录某个模型提供商 |

### 更新各台机器上的 pi-web

**Settings → Machines** 显示每台机器的版本，包括你当前使用的这台。**Check for updates** 检查是否有新版本。**Update** 更新某一台机器，**Update all** 更新所有需要更新的机器。在此期间你可以关闭页面。

- 每台机器更新后，pi-web 会在其上重启。**这会停止 pi-web 正在该机器上运行的会话**，在你确认之前，pi-web 会列出其数量。如果重启前该机器上又启动了另一个会话，pi-web 就不会重启：该机器继续运行旧版本，你可以稍后再次更新。在重启前最后几秒内发送的消息仍可能丢失，因此请避免在机器更新期间在其上开始工作。
- **Update all** 先更新其他机器，最后更新你当前使用的机器。如果某台更新失败，它会就此停止并显示出错原因。
- 已关机、拒绝其令牌或运行开发版本的机器会被跳过。
- 如果某台机器上的 pi-web 是你手动启动的，更新后就没有任何机制能重新启动它。此时 pi-web 会安装更新，并提示你到那台机器上重启。beta.45 及更早版本无法检测到这种情况：pi-web 会在该机器上停止运行，你需要重新启动它。

你也可以直接让 pi 来做，例如“在我所有机器上更新 pi-web”。

移除机器只是将其从列表中删除；它的会话仍保留在原处。如需撤销访问权限（例如笔记本电脑丢失后），请在添加过该设备的各台机器上更改 `PI_WEB_TOKEN`，然后逐一重启它们的 pi-web。

你输入的令牌存储在 `~/.pi/agent/pi-web/machines.json` 中，只有你的用户可以读取。

### 无界面模式：不提供自身网页的机器

如果某台机器你只通过另一个 pi-web 来使用，可以关闭它自身的网页。这称为无界面模式（headless mode）。它仍是同一个 pi-web：会话、计划任务和设置照常工作，但只能通过添加了该机器的 pi-web 访问。该机器自身的地址不再显示任何页面或登录表单。

请先将该机器添加到你的主 pi-web 中，并确认其状态为 **Ready**。

**开启。**在不需要网页的机器上：

1. 将以下这一行添加到 `~/.config/pi-web/env`：

   ```
   PI_WEB_HEADLESS=1
   ```

2. 在 pi 中运行 `/pi-web restart`。这会停止该机器上正在运行的会话。

**关闭。**删除该行，然后再次运行 `/pi-web restart`。

如果你手动启动 pi-web，请改用 `pi-web --headless`。无界面模式需要令牌：没有令牌时 pi-web 不会启动。

> 当某台机器处于无界面模式且你的主 pi-web 已关闭时，无法通过浏览器访问该机器。你仍可以在它的终端中使用 pi。

## 浏览器聊天

打开某个会话页面，使用底部的输入框即可继续这个会话。

- `Enter` 发送，`Shift+Enter` 换行
- 可将图片直接粘贴到输入框中，或用附件按钮选取
- 模型选择器和思考级别选择器位于输入框工具栏中——更改会立即应用到底层的 pi worker
- pi 工作时，`Enter` 会将消息排队至本次运行结束，`Ctrl+Enter`（或 `⌘Enter`）则引导当前回复。在手机上，先将消息排队，然后点按该行上的箭头进行引导。停止按钮可取消本次运行
- 在消息开头输入 `/` 调出提示词模板和技能，或在任意位置输入 `@` 插入文件或文件夹路径
- 每个活跃会话都有专属的 `pi --mode rpc` worker，因此不同会话之间不会相互阻塞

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
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` 下的 `pi-web` 项会在
登录时运行 `~/.config/pi-web/pi-web-start.vbs`，该脚本在加载
`~/.config/pi-web/env`（`PI_WEB_TOKEN`、`PATH` 等）后，以隐藏方式
（无控制台窗口）启动二进制文件。

手动管理方法：

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows 上没有服务守护机制：如果 pi-web 崩溃，它会一直处于停止状态，
直到下次登录（在其他平台上，launchd/systemd 会自动重启它）。

## 故障排查

### 某个提供商在终端中可用，但在 pi-web 中看不到它的模型

该提供商很可能是从你在 `~/.zshrc` 或 `~/.bashrc` 中设置的变量获取登录凭据的。登录时启动的 pi-web 不会读取这些文件。请将该变量同时写入 `~/.config/pi-web/env`。

例如，如果 Claude Code 使用 `CLAUDE_CODE_OAUTH_TOKEN` 登录：

1. 将以下这一行添加到 `~/.config/pi-web/env`，不要带 `export`，也不要加引号：

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. 在 pi 中运行 `/pi-web restart`。这会停止 pi-web 正在运行的会话。

之后这些模型就会出现在模型选择器中。如果日后更换了令牌，也要在此文件中修改，然后再次重启。

在 macOS 上，这需要比 beta.45 更新的版本。如果你在 macOS 或 Linux 上手动启动 pi-web，它不会读取此文件，而是使用启动它的终端中的变量。
